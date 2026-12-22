"""
Automated Protocol and API Tests for QuantumShield BB84 Simulator.
"""

import numpy as np
import pytest
from fastapi.testclient import TestClient
from qiskit.quantum_info import Statevector
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.core.database import Base, get_db
from app.main import app
from app.quantum.alice_encoder import encode_message
from app.quantum.bb84_channel import run_bb84_simulation
from app.quantum.bob_receiver import measure_message
from app.quantum.otp import otp_decrypt, otp_encrypt
from app.quantum.sifting_auditor import audit_security, sample_bits, sift_keys


# ---------------------------------------------------------------------------
# 1. Alice's encoding represents all four BB84 states: |0>, |1>, |+>, |->
# ---------------------------------------------------------------------------
def test_alice_encoding_four_bb84_states():
    bits = [0, 1, 0, 1]
    bases = [0, 0, 1, 1]  # Z, Z, X, X
    circuits = encode_message(bits, bases)
    assert len(circuits) == 4

    # Remove barriers to inspect exact statevectors
    expected_vectors = [
        np.array([1.0, 0.0]),                         # |0>
        np.array([0.0, 1.0]),                         # |1>
        np.array([1.0 / np.sqrt(2), 1.0 / np.sqrt(2)]),   # |+>
        np.array([1.0 / np.sqrt(2), -1.0 / np.sqrt(2)]),  # |->
    ]

    for qc, expected in zip(circuits, expected_vectors):
        sv = Statevector.from_instruction(qc)
        assert np.allclose(sv.data, expected, atol=1e-6)


# ---------------------------------------------------------------------------
# 2. Bob measures correctly when basis matches Alice's
# ---------------------------------------------------------------------------
def test_bob_measures_matching_bases_accurately():
    bits = [0, 1, 0, 1, 1, 0, 1, 0]
    bases = [0, 0, 1, 1, 0, 1, 0, 1]
    circuits = encode_message(bits, bases)
    bob_bits = measure_message(circuits, bases, seed_simulator=123)
    assert bob_bits.tolist() == bits


# ---------------------------------------------------------------------------
# 3. Basis sifting retains only matching bases
# ---------------------------------------------------------------------------
def test_basis_sifting_retains_only_matching_bases():
    alice_bases = [0, 1, 0, 1, 0, 1]
    bob_bases =   [0, 0, 0, 1, 1, 1]
    alice_bits =  [1, 0, 0, 1, 1, 0]
    bob_bits =    [1, 1, 0, 1, 0, 0]

    res = sift_keys(alice_bases, bob_bases, alice_bits, bob_bits)
    assert res.sifted_indices == [0, 2, 3, 5]
    assert res.alice_sifted_key == [1, 0, 1, 0]
    assert res.bob_sifted_key == [1, 0, 1, 0]
    assert res.sifted_key_length == 4


# ---------------------------------------------------------------------------
# 4. No Eve + ideal channel produces 0% QBER and matching sifted keys
# ---------------------------------------------------------------------------
def test_ideal_no_eve_produces_zero_qber():
    res = run_bb84_simulation(
        num_qubits=512,
        eve_probability=0.0,
        noise_enabled=False,
        random_seed=42,
    )
    assert res.audit.qber == 0.0
    assert res.audit.intrusion_detected is False
    assert res.audit.security_verdict == "SAFE"
    assert res.verification.alice_final_key == res.verification.bob_final_key


# ---------------------------------------------------------------------------
# 5. Full intercept-resend attack produces QBER statistically close to 25%
# ---------------------------------------------------------------------------
def test_full_eve_attack_qber_near_25_percent():
    res = run_bb84_simulation(
        num_qubits=1024,
        eve_probability=1.0,
        noise_enabled=False,
        sample_fraction=0.25,
        random_seed=101,
    )
    assert 15.0 <= res.audit.qber <= 35.0
    assert res.audit.intrusion_detected is True
    assert res.audit.security_verdict == "ABORT"


# ---------------------------------------------------------------------------
# 6. 50% Eve interception produces QBER statistically close to 12.5%
# ---------------------------------------------------------------------------
def test_half_eve_attack_qber_near_12_5_percent():
    qbers = []
    for seed in range(200, 206):
        res = run_bb84_simulation(
            num_qubits=512,
            eve_probability=0.5,
            noise_enabled=False,
            sample_fraction=0.25,
            random_seed=seed,
        )
        qbers.append(res.audit.qber)
    mean_qber = float(np.mean(qbers))
    assert 8.0 <= mean_qber <= 18.0


# ---------------------------------------------------------------------------
# 7. Intrusion detection correctly applies the 11% threshold
# ---------------------------------------------------------------------------
def test_intrusion_detection_11_percent_threshold():
    below = audit_security(qber=10.99, sample_size=100, num_errors=11)
    assert below.intrusion_detected is False
    assert below.security_verdict == "SAFE"

    exact = audit_security(qber=11.0, sample_size=100, num_errors=11)
    assert exact.intrusion_detected is True
    assert exact.security_verdict == "ABORT"

    above = audit_security(qber=11.5, sample_size=100, num_errors=12)
    assert above.intrusion_detected is True
    assert above.security_verdict == "ABORT"

    empty_sample = audit_security(qber=0.0, sample_size=0, num_errors=0)
    assert empty_sample.intrusion_detected is True
    assert empty_sample.security_verdict == "ABORT"

    # Wilson 95% CI bounds are ordered and non-trivial for finite samples
    assert 0.0 <= below.qber_ci_lower <= below.qber <= below.qber_ci_upper <= 100.0
    zero_err = audit_security(qber=0.0, sample_size=50, num_errors=0)
    assert zero_err.qber_ci_lower == 0.0
    assert zero_err.qber_ci_upper > 0.0


# ---------------------------------------------------------------------------
# 8. Public sample bits are removed from the final key
# ---------------------------------------------------------------------------
def test_public_sample_bits_removed_from_final_key():
    alice_sifted = [i % 2 for i in range(100)]
    bob_sifted = list(alice_sifted)
    rng = np.random.default_rng(7)
    ver = sample_bits(alice_sifted, bob_sifted, sample_fraction=0.25, rng=rng)
    assert ver.sample_size == 25
    assert ver.final_key_length == 75
    assert len(ver.alice_final_key) == 75
    assert len(ver.bob_final_key) == 75


# ---------------------------------------------------------------------------
# 9. OTP encryption and decryption recover the original plaintext
# ---------------------------------------------------------------------------
def test_otp_encrypt_decrypt_roundtrip():
    rng = np.random.default_rng(99)
    key_bits = rng.integers(0, 2, size=256).tolist()
    message = "QuantumShield OK!"
    ciphertext, used_key = otp_encrypt(message, key_bits)
    assert len(used_key) == len(message.encode("utf-8")) * 8
    recovered = otp_decrypt(ciphertext, used_key)
    assert recovered == message


# ---------------------------------------------------------------------------
# 10, 11, 12. API Tests: OTP guard, invalid config rejection, response schemas
# ---------------------------------------------------------------------------
@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test_qs.db"
    test_engine = create_engine(
        f"sqlite:///{db_file}", connect_args={"check_same_thread": False}
    )
    TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def test_api_health_and_simulate_and_history(client):
    health = client.get("/api/health")
    assert health.status_code == 200
    h_data = health.json()
    assert h_data["status"] == "ok"
    assert "qiskit_version" in h_data

    sim_resp = client.post(
        "/api/simulate",
        json={
            "num_qubits": 256,
            "eve_probability": 0.0,
            "noise_enabled": False,
            "sample_fraction": 0.25,
            "random_seed": 42,
        },
    )
    assert sim_resp.status_code == 200
    data = sim_resp.json()
    assert data["security_verdict"] == "SAFE"
    assert data["intrusion_detected"] is False
    assert data["qber"] == 0.0
    assert data["otp_eligible"] is True
    assert "simulation_id" in data
    assert "protocol_summary" in data
    assert "final_key" not in data  # Secret key must not be exposed

    sim_id = data["simulation_id"]

    # OTP encrypt & decrypt on SAFE session
    enc = client.post("/api/otp/encrypt", json={"simulation_id": sim_id, "plaintext": "BB84!"})
    assert enc.status_code == 200
    enc_data = enc.json()
    assert enc_data["key_bits_used_count"] == 40

    # Key reuse must be blocked!
    reuse = client.post("/api/otp/encrypt", json={"simulation_id": sim_id, "plaintext": "Again"})
    assert reuse.status_code == 403

    dec = client.post(
        "/api/otp/decrypt",
        json={"simulation_id": sim_id, "ciphertext": enc_data["ciphertext"]},
    )
    assert dec.status_code == 200
    assert dec.json()["decrypted_plaintext"] == "BB84!"

    # History endpoints
    hist = client.get("/api/history")
    assert hist.status_code == 200
    assert len(hist.json()) == 1

    detail = client.get(f"/api/history/{sim_id}")
    assert detail.status_code == 200
    assert detail.json()["simulation_id"] == sim_id


def test_api_failed_verdict_blocks_otp(client):
    sim_resp = client.post(
        "/api/simulate",
        json={
            "num_qubits": 256,
            "eve_probability": 1.0,
            "noise_enabled": False,
            "sample_fraction": 0.25,
            "random_seed": 7,
        },
    )
    assert sim_resp.status_code == 200
    data = sim_resp.json()
    assert data["security_verdict"] == "ABORT"
    assert data["otp_eligible"] is False

    otp_resp = client.post(
        "/api/otp/encrypt",
        json={"simulation_id": data["simulation_id"], "plaintext": "Secret"},
    )
    assert otp_resp.status_code == 403


def test_api_rejects_invalid_config(client):
    # num_qubits below minimum 64
    r1 = client.post("/api/simulate", json={"num_qubits": 10})
    assert r1.status_code == 422

    # eve_probability > 1.0
    r2 = client.post("/api/simulate", json={"num_qubits": 128, "eve_probability": 1.5})
    assert r2.status_code == 422

    # sweep with invalid probability
    r3 = client.post(
        "/api/simulate/sweep",
        json={"num_qubits": 64, "interception_probabilities": [0.0, 1.5], "trial_count": 3},
    )
    assert r3.status_code == 400
