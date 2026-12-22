"""
Persistent Authenticated-Encryption (AES-256-GCM) OTP Session Store.

Design:
  - Uses AES-256-GCM (`cryptography.hazmat.primitives.ciphers.aead.AESGCM`)
    with a per-record 16-byte random salt, HKDF-SHA256 key derivation from
    `settings.session_secret`, 12-byte random nonce, and `simulation_id` as
    associated authenticated data (AAD).
  - Enforces a 24-hour TTL (`expires_at`) and opportunistically purges expired
    sessions.
  - Performs atomic conditional `UPDATE ... WHERE key_consumed = 0` so
    concurrent requests cannot consume the same OTP key twice.
"""

from __future__ import annotations

import base64
import json
import os
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.simulation import OTPSessionRecord


def _utc_now_naive() -> datetime:
    """Return current UTC time as naive datetime for consistent SQLite comparison."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _derive_aes_key(secret: str, salt: bytes) -> bytes:
    """Derive a 256-bit AES key from the configured secret and random salt."""
    hkdf = HKDF(
        algorithm=hashes.SHA256(),
        length=32,
        salt=salt,
        info=b"quantumshield-otp-session-v1",
    )
    return hkdf.derive(secret.encode("utf-8"))


def seal_bits(bits: list[int], simulation_id: str, secret: str | None = None) -> str:
    """Encrypt and authenticate a bit list using AES-256-GCM bound to simulation_id."""
    active_secret = secret if secret is not None else settings.session_secret
    payload = json.dumps(bits, separators=(",", ":")).encode("utf-8")
    salt = os.urandom(16)
    nonce = os.urandom(12)
    key = _derive_aes_key(active_secret, salt)
    aad = simulation_id.encode("utf-8")
    ct = AESGCM(key).encrypt(nonce, payload, aad)
    return base64.b64encode(salt + nonce + ct).decode("ascii")


def unseal_bits(token: str, simulation_id: str, secret: str | None = None) -> list[int]:
    """Decrypt and verify an AES-256-GCM sealed bit list."""
    active_secret = secret if secret is not None else settings.session_secret
    try:
        raw = base64.b64decode(token.encode("ascii"), validate=True)
        if len(raw) < 16 + 12 + 16:
            raise ValueError("Malformed sealed session token.")
        salt = raw[:16]
        nonce = raw[16:28]
        ct = raw[28:]
        key = _derive_aes_key(active_secret, salt)
        aad = simulation_id.encode("utf-8")
        payload = AESGCM(key).decrypt(nonce, ct, aad)
        return [int(b) for b in json.loads(payload.decode("utf-8"))]
    except (InvalidTag, ValueError, json.JSONDecodeError) as exc:
        raise ValueError("Session key integrity verification failed.") from exc


@dataclass
class SessionKeyState:
    simulation_id: str
    final_key_bits: list[int]
    security_verdict: str
    key_consumed: bool = False
    used_key_slice: list[int] = field(default_factory=list)


class SessionKeyStore:
    """SQLite-backed AES-256-GCM store for active BB84 OTP demonstration sessions."""

    def save_session(
        self,
        db: Session,
        simulation_id: str,
        final_key_bits: list[int],
        security_verdict: str,
    ) -> None:
        now = _utc_now_naive()
        expires_at = now + timedelta(hours=settings.otp_session_ttl_hours)

        try:
            db.query(OTPSessionRecord).filter(
                OTPSessionRecord.expires_at < now
            ).delete(synchronize_session=False)

            record = OTPSessionRecord(
                simulation_id=simulation_id,
                sealed_final_key=seal_bits(final_key_bits, simulation_id),
                security_verdict=security_verdict,
                key_consumed=False,
                sealed_used_slice=None,
                created_at=now,
                expires_at=expires_at,
            )
            db.merge(record)
            db.commit()
        except Exception:
            db.rollback()
            raise

    def get_session(self, db: Session, simulation_id: str) -> SessionKeyState | None:
        record = (
            db.query(OTPSessionRecord)
            .filter(OTPSessionRecord.simulation_id == simulation_id)
            .first()
        )
        if record is None:
            return None

        now = _utc_now_naive()
        expires_at = record.expires_at
        if expires_at.tzinfo is not None:
            expires_at = expires_at.astimezone(timezone.utc).replace(tzinfo=None)

        if expires_at < now:
            db.delete(record)
            db.commit()
            return None

        used_slice = (
            unseal_bits(record.sealed_used_slice, simulation_id)
            if record.sealed_used_slice
            else []
        )
        return SessionKeyState(
            simulation_id=record.simulation_id,
            final_key_bits=unseal_bits(record.sealed_final_key, simulation_id),
            security_verdict=record.security_verdict,
            key_consumed=record.key_consumed,
            used_key_slice=used_slice,
        )

    def mark_consumed_atomic(
        self,
        db: Session,
        simulation_id: str,
        used_slice: list[int],
    ) -> bool:
        """
        Atomically mark a session key as consumed if not already consumed and not expired.

        Returns True if this caller won the atomic update, False otherwise.
        """
        now = _utc_now_naive()
        sealed_slice = seal_bits(used_slice, simulation_id)
        try:
            updated = (
                db.query(OTPSessionRecord)
                .filter(
                    OTPSessionRecord.simulation_id == simulation_id,
                    OTPSessionRecord.key_consumed.is_(False),
                    OTPSessionRecord.expires_at >= now,
                )
                .update(
                    {
                        OTPSessionRecord.key_consumed: True,
                        OTPSessionRecord.sealed_used_slice: sealed_slice,
                    },
                    synchronize_session=False,
                )
            )
            db.commit()
            return updated == 1
        except Exception:
            db.rollback()
            raise


session_key_store = SessionKeyStore()
