"""
Security, Tampering, Expiration, and Concurrency Tests for QuantumShield.
"""

import base64
import threading
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker

from app.core.config import resolve_session_secret
from app.core.database import Base, get_db
from app.main import app
from app.models.simulation import OTPSessionRecord
from app.services.session_store import seal_bits, unseal_bits


@pytest.fixture()
def db_and_client(tmp_path):
    db_file = tmp_path / "test_sec.db"
    test_engine = create_engine(
        f"sqlite:///{db_file}",
        connect_args={"check_same_thread": False, "timeout": 15},
    )

    @event.listens_for(test_engine, "connect")
    def _pragmas(dbapi_conn, _rec):
        cur = dbapi_conn.cursor()
        cur.execute("PRAGMA journal_mode=WAL;")
        cur.execute("PRAGMA busy_timeout=5000;")
        cur.close()

    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        except Exception:
            db.rollback()
            raise
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as client:
        yield TestingSessionLocal, client
    app.dependency_overrides.clear()


# ---------------------------------------------------------------------------
# 1. AES-256-GCM Encryption Tampering & AAD Binding
# ---------------------------------------------------------------------------
def test_aes_gcm_tampering_and_aad_binding():
    secret = "a-very-strong-test-secret-of-32-plus-chars!"
    sim_id = "sim-1234"
    bits = [0, 1, 1, 0, 1, 0, 0, 1]

    token = seal_bits(bits, simulation_id=sim_id, secret=secret)
    assert unseal_bits(token, simulation_id=sim_id, secret=secret) == bits

    # Tamper with ciphertext byte
    raw = bytearray(base64.b64decode(token))
    raw[-1] ^= 0xFF
    tampered = base64.b64encode(bytes(raw)).decode("ascii")
    with pytest.raises(ValueError, match="integrity"):
        unseal_bits(tampered, simulation_id=sim_id, secret=secret)

    # Wrong AAD (simulation_id mismatch)
    with pytest.raises(ValueError, match="integrity"):
        unseal_bits(token, simulation_id="sim-other", secret=secret)

    # Wrong secret
    with pytest.raises(ValueError, match="integrity"):
        unseal_bits(token, simulation_id=sim_id, secret="b" * 40)


# ---------------------------------------------------------------------------
# 2. Production Secret Validation
# ---------------------------------------------------------------------------
def test_session_secret_validation():
    with pytest.raises(ValueError, match="QUANTUMSHIELD_SESSION_SECRET"):
        resolve_session_secret("production", None)

    with pytest.raises(ValueError, match="QUANTUMSHIELD_SESSION_SECRET"):
        resolve_session_secret("production", "too-short")

    with pytest.raises(ValueError, match="too short"):
        resolve_session_secret("development", "weak-secret")

    strong = "x" * 32
    assert resolve_session_secret("production", strong) == strong

    dev1 = resolve_session_secret("development", None)
    dev2 = resolve_session_secret("development", None)
    assert len(dev1) >= 32
    assert dev1 != dev2


# ---------------------------------------------------------------------------
# 3. Expired OTP Session Rejection
# ---------------------------------------------------------------------------
def test_expired_otp_session_rejected(db_and_client):
    SessionMaker, client = db_and_client

    sim = client.post(
        "/api/simulate",
        json={"num_qubits": 256, "eve_probability": 0.0, "random_seed": 42},
    ).json()
    sim_id = sim["simulation_id"]

    # Force expiration in SQLite
    db = SessionMaker()
    rec = db.query(OTPSessionRecord).filter_by(simulation_id=sim_id).first()
    assert rec is not None
    rec.expires_at = (datetime.now(timezone.utc) - timedelta(minutes=5)).replace(tzinfo=None)
    db.commit()
    db.close()

    resp = client.post(
        "/api/otp/encrypt",
        json={"simulation_id": sim_id, "plaintext": "HI"},
    )
    assert resp.status_code == 404


# ---------------------------------------------------------------------------
# 4. Concurrent OTP Encryption Requests — Atomic Single-Use Enforcement
# ---------------------------------------------------------------------------
def test_concurrent_otp_encrypt_allows_only_one(db_and_client):
    _SessionMaker, client = db_and_client

    sim = client.post(
        "/api/simulate",
        json={"num_qubits": 512, "eve_probability": 0.0, "random_seed": 42},
    ).json()
    sim_id = sim["simulation_id"]

    barrier = threading.Barrier(8)

    def attempt_encrypt(_idx: int) -> int:
        barrier.wait(timeout=5)
        r = client.post(
            "/api/otp/encrypt",
            json={"simulation_id": sim_id, "plaintext": "RACE"},
        )
        return r.status_code

    with ThreadPoolExecutor(max_workers=8) as pool:
        statuses = list(pool.map(attempt_encrypt, range(8)))

    assert statuses.count(200) == 1
    assert statuses.count(403) == 7


def test_concurrent_atomic_store_consume_allows_only_one(db_and_client):
    SessionMaker, _client = db_and_client
    from app.services.session_store import session_key_store

    db_init = SessionMaker()
    session_key_store.save_session(
        db=db_init,
        simulation_id="concurrent-store-test",
        final_key_bits=[1, 0, 1, 0, 1, 0, 1, 0] * 4,
        security_verdict="SAFE",
    )
    db_init.close()

    barrier = threading.Barrier(8)

    def attempt_claim(_idx: int) -> bool:
        db = SessionMaker()
        try:
            barrier.wait(timeout=5)
            return session_key_store.mark_consumed_atomic(
                db=db,
                simulation_id="concurrent-store-test",
                used_slice=[1, 0, 1, 0, 1, 0, 1, 0],
            )
        finally:
            db.close()

    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(attempt_claim, range(8)))

    assert results.count(True) == 1
    assert results.count(False) == 7


# ---------------------------------------------------------------------------
# 5. No Key Preview Exposure & Failed Verdict Blocks OTP
# ---------------------------------------------------------------------------
def test_no_key_preview_and_failed_verdict_blocks_otp(db_and_client):
    _SessionMaker, client = db_and_client

    safe_sim = client.post(
        "/api/simulate",
        json={"num_qubits": 512, "eve_probability": 0.0, "random_seed": 42},
    ).json()
    enc_resp = client.post(
        "/api/otp/encrypt",
        json={"simulation_id": safe_sim["simulation_id"], "plaintext": "OK"},
    )
    assert enc_resp.status_code == 200
    enc_data = enc_resp.json()
    assert "key_bits_used_preview" not in enc_data
    assert enc_data["key_bits_used_count"] == 16

    # Reuse blocked
    reuse = client.post(
        "/api/otp/encrypt",
        json={"simulation_id": safe_sim["simulation_id"], "plaintext": "OK"},
    )
    assert reuse.status_code == 403

    # Failed verdict (100% Eve) blocks OTP
    abort_sim = client.post(
        "/api/simulate",
        json={"num_qubits": 256, "eve_probability": 1.0, "random_seed": 7},
    ).json()
    assert abort_sim["security_verdict"] == "ABORT"
    blocked = client.post(
        "/api/otp/encrypt",
        json={"simulation_id": abort_sim["simulation_id"], "plaintext": "NO"},
    )
    assert blocked.status_code == 403
