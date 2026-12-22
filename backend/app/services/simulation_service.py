"""Service layer coordinating BB84 simulations, SQLite history, and OTP."""

from __future__ import annotations

import json
import time
import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.models.simulation import SimulationRecord
from app.quantum.bb84_channel import run_bb84_simulation, run_qber_sweep
from app.quantum.otp import otp_decrypt, otp_encrypt
from app.quantum.sifting_auditor import QBER_THRESHOLD_PERCENT
from app.schemas.simulation import (
    BasisSummary,
    BitComparisonSummary,
    BitSummary,
    EveSummary,
    HistoryDetail,
    HistoryItem,
    NoiseComparisonRequest,
    NoiseComparisonResponse,
    NoiseScenarioPoint,
    OTPDecryptRequest,
    OTPDecryptResponse,
    OTPEncryptRequest,
    OTPEncryptResponse,
    ProtocolSummary,
    QubitPreviewRow,
    SimulationRequest,
    SimulationResponse,
    SweepPoint,
    SweepRequest,
    SweepResponse,
)
from app.services.session_store import session_key_store


def _basis_label(basis: int | None) -> str | None:
    if basis is None:
        return None
    return "Z" if basis == 0 else "X"


def execute_and_record_simulation(
    req: SimulationRequest,
    db: Session,
) -> SimulationResponse:
    """Run BB84 simulation, persist metadata to SQLite, and cache session key."""
    sim = run_bb84_simulation(
        num_qubits=req.num_qubits,
        eve_probability=req.eve_probability,
        noise_enabled=req.noise_enabled,
        depolarizing_error=req.depolarizing_error,
        readout_error=req.readout_error,
        sample_fraction=req.sample_fraction,
        random_seed=req.random_seed,
    )

    sim_id = str(uuid.uuid4())
    created_at = datetime.now(timezone.utc)

    alice_zeros = sum(1 for b in sim.alice_bits if b == 0)
    alice_ones = sim.num_qubits - alice_zeros
    alice_z = sum(1 for b in sim.alice_bases if b == 0)
    alice_x = sim.num_qubits - alice_z
    bob_z = sum(1 for b in sim.bob_bases if b == 0)
    bob_x = sim.num_qubits - bob_z

    sifted_matching = sum(
        1
        for a, b in zip(sim.sifting.alice_sifted_key, sim.sifting.bob_sifted_key)
        if a == b
    )
    sifted_mismatched = sim.sifting.sifted_key_length - sifted_matching

    sifting_eff = (
        round((sim.sifting.sifted_key_length / sim.num_qubits) * 100.0, 2)
        if sim.num_qubits > 0
        else 0.0
    )

    protocol_summary = ProtocolSummary(
        transmitted_qubits=sim.num_qubits,
        basis_matched_sifted=sim.sifting.sifted_key_length,
        verification_bits_removed=sim.verification.sample_size,
        final_remaining_key_bits=sim.verification.final_key_length,
        sifting_efficiency_percent=sifting_eff,
    )

    # Map original qubit indices that were used for verification
    sifted_idx_to_orig = sim.sifting.sifted_indices
    verified_orig_indices = {
        sifted_idx_to_orig[s_idx] for s_idx in sim.verification.sampled_indices
    }
    intercepted_set = set(sim.interception_log.intercepted_indices)

    preview_limit = min(32, sim.num_qubits)
    qubit_preview: list[QubitPreviewRow] = []
    for i in range(preview_limit):
        a_bit = int(sim.alice_bits[i])
        a_basis = int(sim.alice_bases[i])
        b_basis = int(sim.bob_bases[i])
        b_bit = int(sim.bob_bits[i])
        e_basis = sim.interception_log.eve_bases[i]
        qubit_preview.append(
            QubitPreviewRow(
                index=i,
                alice_bit=a_bit,
                alice_basis="Z" if a_basis == 0 else "X",
                eve_intercepted=i in intercepted_set,
                eve_basis=_basis_label(e_basis),
                bob_basis="Z" if b_basis == 0 else "X",
                bob_bit=b_bit,
                bases_match=(a_basis == b_basis),
                bit_match=(a_bit == b_bit),
                used_for_verification=(i in verified_orig_indices),
            )
        )

    # Persist metadata only (never store secret keys)
    record = SimulationRecord(
        id=sim_id,
        created_at=created_at,
        num_qubits=sim.num_qubits,
        eve_probability=sim.eve_probability,
        noise_enabled=sim.noise_enabled,
        depolarizing_error=sim.depolarizing_error,
        readout_error=sim.readout_error,
        sample_fraction=sim.sample_fraction,
        random_seed=sim.random_seed,
        channel_mode=sim.channel_mode,
        sifted_key_length=sim.sifting.sifted_key_length,
        verification_sample_size=sim.verification.sample_size,
        verification_errors=sim.verification.num_errors,
        final_key_length=sim.verification.final_key_length,
        qber=sim.audit.qber,
        qber_threshold=sim.audit.qber_threshold,
        intrusion_detected=sim.audit.intrusion_detected,
        security_verdict=sim.audit.security_verdict,
        verdict_label=sim.audit.verdict_label,
        verdict_reason=sim.audit.reason,
        execution_time_ms=sim.execution_time_ms,
        protocol_summary_json=protocol_summary.model_dump_json(),
    )
    db.add(record)
    db.commit()

    # Cache sealed key in SQLite OTP session store for optional OTP demo
    session_key_store.save_session(
        db=db,
        simulation_id=sim_id,
        final_key_bits=sim.verification.alice_final_key,
        security_verdict=sim.audit.security_verdict,
    )

    otp_eligible = (
        sim.audit.security_verdict == "SAFE"
        and sim.verification.final_key_length >= 8
    )

    return SimulationResponse(
        simulation_id=sim_id,
        created_at=created_at,
        num_qubits=sim.num_qubits,
        eve_probability=sim.eve_probability,
        noise_enabled=sim.noise_enabled,
        depolarizing_error=sim.depolarizing_error,
        readout_error=sim.readout_error,
        sample_fraction=sim.sample_fraction,
        random_seed=sim.random_seed,
        channel_mode=sim.channel_mode,
        alice_bits_summary=BitSummary(
            zeros=alice_zeros, ones=alice_ones, total=sim.num_qubits
        ),
        alice_bases_summary=BasisSummary(
            z_basis=alice_z, x_basis=alice_x, total=sim.num_qubits
        ),
        bob_bases_summary=BasisSummary(
            z_basis=bob_z, x_basis=bob_x, total=sim.num_qubits
        ),
        eve_summary=EveSummary(
            enabled=sim.eve_probability > 0.0,
            configured_probability=sim.eve_probability,
            intercepted_count=sim.interception_log.total_intercepted,
            actual_interception_rate=round(
                sim.interception_log.interception_rate * 100.0, 2
            ),
        ),
        bit_comparison_summary=BitComparisonSummary(
            sifted_total=sim.sifting.sifted_key_length,
            sifted_matching=sifted_matching,
            sifted_mismatched=sifted_mismatched,
            sample_size=sim.verification.sample_size,
            sample_matching=sim.verification.sample_size - sim.verification.num_errors,
            sample_mismatched=sim.verification.num_errors,
        ),
        sifted_key_length=sim.sifting.sifted_key_length,
        verification_sample_size=sim.verification.sample_size,
        verification_errors=sim.verification.num_errors,
        qber=sim.audit.qber,
        qber_ci_lower=sim.audit.qber_ci_lower,
        qber_ci_upper=sim.audit.qber_ci_upper,
        qber_threshold=sim.audit.qber_threshold,
        intrusion_detected=sim.audit.intrusion_detected,
        security_verdict=sim.audit.security_verdict,
        verdict_label=sim.audit.verdict_label,
        verdict_reason=sim.audit.reason,
        final_key_length=sim.verification.final_key_length,
        otp_eligible=otp_eligible,
        protocol_summary=protocol_summary,
        qubit_preview=qubit_preview,
        execution_time_ms=sim.execution_time_ms,
    )


def execute_sweep(req: SweepRequest) -> SweepResponse:
    """Execute Monte Carlo QBER vs Eve interception probability sweep."""
    for p in req.interception_probabilities:
        if not (0.0 <= p <= 1.0):
            raise ValueError(f"Invalid interception probability {p}; must be in [0.0, 1.0].")

    start = time.perf_counter()
    raw_points = run_qber_sweep(
        num_qubits=req.num_qubits,
        interception_probabilities=req.interception_probabilities,
        trial_count=req.trial_count,
        noise_enabled=req.noise_enabled,
        depolarizing_error=req.depolarizing_error,
        readout_error=req.readout_error,
        sample_fraction=req.sample_fraction,
        base_seed=req.random_seed,
    )
    elapsed_ms = round((time.perf_counter() - start) * 1000.0, 2)

    return SweepResponse(
        num_qubits=req.num_qubits,
        trial_count=req.trial_count,
        noise_enabled=req.noise_enabled,
        qber_threshold=QBER_THRESHOLD_PERCENT,
        points=[SweepPoint(**pt) for pt in raw_points],
        execution_time_ms=elapsed_ms,
    )


def execute_noise_comparison(req: NoiseComparisonRequest) -> NoiseComparisonResponse:
    """Run the 4 benchmark scenarios: Ideal, Noisy, Eve Attack, Eve + Noise."""
    configs = [
        ("Ideal Channel", 0.0, False),
        ("Noisy Channel", 0.0, True),
        ("Eve Attack (100%)", 1.0, False),
        ("Eve + Noise", 1.0, True),
    ]
    scenarios: list[NoiseScenarioPoint] = []
    for idx, (label, p_eve, noise_on) in enumerate(configs):
        seed = (req.random_seed + idx * 100) if req.random_seed is not None else None
        res = run_bb84_simulation(
            num_qubits=req.num_qubits,
            eve_probability=p_eve,
            noise_enabled=noise_on,
            depolarizing_error=req.depolarizing_error if noise_on else 0.0,
            readout_error=req.readout_error if noise_on else 0.0,
            sample_fraction=req.sample_fraction,
            random_seed=seed,
        )
        scenarios.append(
            NoiseScenarioPoint(
                scenario=label,
                qber=res.audit.qber,
                final_key_length=res.verification.final_key_length,
                intrusion_detected=res.audit.intrusion_detected,
                security_verdict=res.audit.security_verdict,
            )
        )

    return NoiseComparisonResponse(
        num_qubits=req.num_qubits,
        qber_threshold=QBER_THRESHOLD_PERCENT,
        scenarios=scenarios,
    )


def encrypt_with_session_otp(req: OTPEncryptRequest, db: Session) -> OTPEncryptResponse:
    """Encrypt plaintext using the session's distilled BB84 key (single-use)."""
    state = session_key_store.get_session(db, req.simulation_id)
    if state is None:
        raise LookupError(
            "Simulation session key not found or expired. Run a new simulation."
        )
    if state.security_verdict != "SAFE":
        raise PermissionError(
            "OTP encryption is blocked: this session failed the 11% QBER security audit."
        )
    if state.key_consumed:
        raise PermissionError(
            "One-Time Pad key has already been consumed in this session. "
            "OTP keys must never be reused; run a new simulation."
        )

    ciphertext, used_key = otp_encrypt(req.plaintext, state.final_key_bits)
    claimed = session_key_store.mark_consumed_atomic(db, req.simulation_id, used_key)
    if not claimed:
        raise PermissionError(
            "One-Time Pad key has already been consumed or expired in this session. "
            "OTP keys must never be reused; run a new simulation."
        )

    return OTPEncryptResponse(
        simulation_id=req.simulation_id,
        ciphertext=ciphertext,
        key_bits_used_count=len(used_key),
        remaining_key_length=len(state.final_key_bits) - len(used_key),
        encryption_status="ENCRYPTED_ONE_TIME_KEY_CONSUMED",
    )


def decrypt_with_session_otp(req: OTPDecryptRequest, db: Session) -> OTPDecryptResponse:
    """Decrypt ciphertext using the exact key slice consumed during encryption."""
    state = session_key_store.get_session(db, req.simulation_id)
    if state is None:
        raise LookupError(
            "Simulation session key not found or expired. Run a new simulation."
        )
    if state.security_verdict != "SAFE":
        raise PermissionError(
            "OTP decryption is blocked: session failed the 11% QBER security audit."
        )
    if not state.key_consumed or not state.used_key_slice:
        raise ValueError(
            "No message has been encrypted in this session yet."
        )

    plaintext = otp_decrypt(req.ciphertext, state.used_key_slice)
    return OTPDecryptResponse(
        simulation_id=req.simulation_id,
        decrypted_plaintext=plaintext,
        decryption_status="DECRYPTED_SUCCESS",
    )


def list_simulation_history(db: Session, limit: int = 50) -> list[HistoryItem]:
    """Return recent simulation summaries ordered newest-first."""
    records = (
        db.query(SimulationRecord)
        .order_by(SimulationRecord.created_at.desc())
        .limit(limit)
        .all()
    )
    return [
        HistoryItem(
            simulation_id=r.id,
            created_at=r.created_at,
            num_qubits=r.num_qubits,
            eve_probability=r.eve_probability,
            noise_enabled=r.noise_enabled,
            depolarizing_error=r.depolarizing_error,
            readout_error=r.readout_error,
            channel_mode=r.channel_mode,
            qber=r.qber,
            sifted_key_length=r.sifted_key_length,
            final_key_length=r.final_key_length,
            intrusion_detected=r.intrusion_detected,
            security_verdict=r.security_verdict,
            verdict_label=r.verdict_label,
            execution_time_ms=r.execution_time_ms,
        )
        for r in records
    ]


def get_simulation_detail(db: Session, simulation_id: str) -> HistoryDetail | None:
    """Return detailed metadata for a single simulation ID."""
    r = (
        db.query(SimulationRecord)
        .filter(SimulationRecord.id == simulation_id)
        .first()
    )
    if r is None:
        return None
    summary = ProtocolSummary(**json.loads(r.protocol_summary_json))
    return HistoryDetail(
        simulation_id=r.id,
        created_at=r.created_at,
        num_qubits=r.num_qubits,
        eve_probability=r.eve_probability,
        noise_enabled=r.noise_enabled,
        depolarizing_error=r.depolarizing_error,
        readout_error=r.readout_error,
        channel_mode=r.channel_mode,
        qber=r.qber,
        sifted_key_length=r.sifted_key_length,
        final_key_length=r.final_key_length,
        intrusion_detected=r.intrusion_detected,
        security_verdict=r.security_verdict,
        verdict_label=r.verdict_label,
        execution_time_ms=r.execution_time_ms,
        sample_fraction=r.sample_fraction,
        random_seed=r.random_seed,
        verification_sample_size=r.verification_sample_size,
        verification_errors=r.verification_errors,
        qber_threshold=r.qber_threshold,
        verdict_reason=r.verdict_reason,
        protocol_summary=summary,
    )
