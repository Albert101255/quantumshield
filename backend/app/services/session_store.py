"""
Persistent Sealed Session Key Store for Educational OTP Demonstration.

Replaces purely in-memory storage so OTP sessions survive server restarts
and work across multiple worker processes sharing the SQLite database.

Design:
  - Stored in a dedicated `otp_sessions` table separate from `simulations`
    history, with an explicit 24-hour TTL (`expires_at`).
  - Key bit arrays are sealed using an HMAC-SHA256 keystream derived from
    `settings.session_secret` and a random 16-byte salt before persistence,
    so plaintext keys are never written to SQLite.
  - Note: For multi-host production deployments, an external store such as
    Redis with KMS-managed envelope encryption would be used.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone

from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.simulation import OTPSessionRecord


@dataclass
class SessionKeyState:
    simulation_id: str
    final_key_bits: list[int]
    security_verdict: str
    key_consumed: bool = False
    used_key_slice: list[int] = field(default_factory=list)


def _derive_keystream(secret: str, salt: bytes, length: int) -> bytes:
    """Derive a deterministic keystream of `length` bytes using HMAC-SHA256."""
    out = bytearray()
    counter = 0
    secret_bytes = secret.encode("utf-8")
    while len(out) < length:
        msg = salt + counter.to_bytes(4, "big")
        out.extend(hmac.new(secret_bytes, msg, hashlib.sha256).digest())
        counter += 1
    return bytes(out[:length])


def _seal_bits(bits: list[int]) -> str:
    payload = json.dumps(bits, separators=(",", ":")).encode("utf-8")
    salt = os.urandom(16)
    stream = _derive_keystream(settings.session_secret, salt, len(payload))
    cipher = bytes(a ^ b for a, b in zip(payload, stream))
    return base64.b64encode(salt + cipher).decode("ascii")


def _unseal_bits(token: str) -> list[int]:
    raw = base64.b64decode(token.encode("ascii"))
    salt, cipher = raw[:16], raw[16:]
    stream = _derive_keystream(settings.session_secret, salt, len(cipher))
    payload = bytes(a ^ b for a, b in zip(cipher, stream))
    return [int(b) for b in json.loads(payload.decode("utf-8"))]


class SessionKeyStore:
    """SQLite-backed sealed store for active BB84 OTP demonstration sessions."""

    def save_session(
        self,
        db: Session,
        simulation_id: str,
        final_key_bits: list[int],
        security_verdict: str,
    ) -> None:
        now = datetime.now(timezone.utc)
        expires_at = now + timedelta(hours=settings.otp_session_ttl_hours)

        # Clean up expired sessions opportunistically
        db.query(OTPSessionRecord).filter(
            OTPSessionRecord.expires_at < now
        ).delete(synchronize_session=False)

        record = OTPSessionRecord(
            simulation_id=simulation_id,
            sealed_final_key=_seal_bits(final_key_bits),
            security_verdict=security_verdict,
            key_consumed=False,
            sealed_used_slice=None,
            created_at=now,
            expires_at=expires_at,
        )
        db.merge(record)
        db.commit()

    def get_session(self, db: Session, simulation_id: str) -> SessionKeyState | None:
        record = (
            db.query(OTPSessionRecord)
            .filter(OTPSessionRecord.simulation_id == simulation_id)
            .first()
        )
        if record is None:
            return None

        now = datetime.now(timezone.utc)
        expires_at = record.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at < now:
            db.delete(record)
            db.commit()
            return None

        used_slice = (
            _unseal_bits(record.sealed_used_slice)
            if record.sealed_used_slice
            else []
        )
        return SessionKeyState(
            simulation_id=record.simulation_id,
            final_key_bits=_unseal_bits(record.sealed_final_key),
            security_verdict=record.security_verdict,
            key_consumed=record.key_consumed,
            used_key_slice=used_slice,
        )

    def mark_consumed(
        self,
        db: Session,
        simulation_id: str,
        used_slice: list[int],
    ) -> None:
        record = (
            db.query(OTPSessionRecord)
            .filter(OTPSessionRecord.simulation_id == simulation_id)
            .first()
        )
        if record is not None:
            record.key_consumed = True
            record.sealed_used_slice = _seal_bits(used_slice)
            db.commit()


session_key_store = SessionKeyStore()
