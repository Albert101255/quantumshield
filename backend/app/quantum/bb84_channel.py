"""
End-to-End BB84 Quantum Channel Orchestrator.

Coordinates:
  1. Alice's random bits/bases and single-qubit circuit encoding.
  2. Eve's probabilistic intercept-resend attack (when p_eve > 0).
  3. Quantum channel execution on Qiskit AerSimulator (ideal or noisy).
  4. Bob's random basis generation and 1-shot measurement.
  5. Classical basis sifting, public sample verification, QBER calculation,
     and 11% Shor-Preskill threshold auditing.
  6. Monte Carlo QBER vs Eve interception probability sweeps.
"""

from __future__ import annotations

import time
from dataclasses import dataclass
import numpy as np

from app.quantum.alice_encoder import encode_message, generate_alice_bits_and_bases
from app.quantum.bob_receiver import generate_bob_bases, measure_message
from app.quantum.eavesdropper_sim import InterceptionLog, intercept_resend
from app.quantum.noise_model import create_simulator
from app.quantum.sifting_auditor import (
    QBER_THRESHOLD_PERCENT,
    SampleVerificationResult,
    SecurityAuditResult,
    SiftingResult,
    audit_security,
    sample_bits,
    sift_keys,
)


@dataclass
class BB84SimulationResult:
    num_qubits: int
    eve_probability: float
    noise_enabled: bool
    depolarizing_error: float
    readout_error: float
    sample_fraction: float
    random_seed: int | None
    channel_mode: str

    alice_bits: list[int]
    alice_bases: list[int]
    bob_bases: list[int]
    bob_bits: list[int]

    interception_log: InterceptionLog
    sifting: SiftingResult
    verification: SampleVerificationResult
    audit: SecurityAuditResult
    execution_time_ms: float


def run_bb84_simulation(
    num_qubits: int = 512,
    eve_probability: float = 0.0,
    noise_enabled: bool = False,
    depolarizing_error: float = 0.0,
    readout_error: float = 0.0,
    sample_fraction: float = 0.25,
    random_seed: int | None = None,
) -> BB84SimulationResult:
    """Execute a complete BB84 QKD & Eavesdropper Detection simulation."""
    start_time = time.perf_counter()

    rng = np.random.default_rng(random_seed)
    sim_seed = int(rng.integers(0, 2**31 - 1)) if random_seed is not None else None

    # 1. Alice generates bits & bases and encodes 1 circuit per qubit
    alice_bits, alice_bases = generate_alice_bits_and_bases(num_qubits, rng)
    circuits = encode_message(alice_bits, alice_bases)

    # 2. Configure Qiskit AerSimulator (ideal or noisy)
    effective_depol = depolarizing_error if noise_enabled else 0.0
    effective_readout = readout_error if noise_enabled else 0.0
    simulator = create_simulator(
        noise_enabled=noise_enabled,
        depolarizing_prob=effective_depol,
        readout_prob=effective_readout,
    )
    channel_mode = "noisy_aer" if (noise_enabled and (effective_depol > 0 or effective_readout > 0)) else "ideal"

    # 3. Eve's intercept-resend attack
    forwarded_circuits, interception_log = intercept_resend(
        circuits=circuits,
        p_eve=eve_probability,
        simulator=simulator,
        rng=rng,
        seed_simulator=sim_seed,
    )

    # 4. Bob generates independent random bases and measures each qubit
    bob_bases = generate_bob_bases(num_qubits, rng)
    bob_seed = (sim_seed + 1) if sim_seed is not None else None
    bob_bits = measure_message(
        circuits=forwarded_circuits,
        bob_bases=bob_bases,
        simulator=simulator,
        seed_simulator=bob_seed,
    )

    # 5. Basis sifting
    sifting = sift_keys(alice_bases, bob_bases, alice_bits, bob_bits)

    # 6. Public sample verification & QBER calculation
    verification = sample_bits(
        alice_sifted_key=sifting.alice_sifted_key,
        bob_sifted_key=sifting.bob_sifted_key,
        sample_fraction=sample_fraction,
        rng=rng,
    )

    # 7. Intrusion detection audit
    audit = audit_security(
        qber=verification.qber,
        sample_size=verification.sample_size,
        num_errors=verification.num_errors,
        threshold=QBER_THRESHOLD_PERCENT,
    )

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0

    return BB84SimulationResult(
        num_qubits=num_qubits,
        eve_probability=eve_probability,
        noise_enabled=noise_enabled,
        depolarizing_error=effective_depol,
        readout_error=effective_readout,
        sample_fraction=sample_fraction,
        random_seed=random_seed,
        channel_mode=channel_mode,
        alice_bits=alice_bits.tolist(),
        alice_bases=alice_bases.tolist(),
        bob_bases=bob_bases.tolist(),
        bob_bits=bob_bits.tolist(),
        interception_log=interception_log,
        sifting=sifting,
        verification=verification,
        audit=audit,
        execution_time_ms=round(elapsed_ms, 2),
    )


def run_qber_sweep(
    num_qubits: int = 256,
    interception_probabilities: list[float] | None = None,
    trial_count: int = 20,
    noise_enabled: bool = False,
    depolarizing_error: float = 0.0,
    readout_error: float = 0.0,
    sample_fraction: float = 0.25,
    base_seed: int | None = None,
) -> list[dict]:
    """
    Run a Monte Carlo sweep of QBER across multiple Eve interception probabilities.

    Returns per-probability mean QBER, standard deviation, and individual trial QBERs.
    """
    if interception_probabilities is None:
        interception_probabilities = [0.0, 0.25, 0.5, 0.75, 1.0]

    sweep_results: list[dict] = []
    seed_counter = base_seed if base_seed is not None else None

    for p_eve in interception_probabilities:
        trial_qbers: list[float] = []
        for _ in range(trial_count):
            sim_res = run_bb84_simulation(
                num_qubits=num_qubits,
                eve_probability=p_eve,
                noise_enabled=noise_enabled,
                depolarizing_error=depolarizing_error,
                readout_error=readout_error,
                sample_fraction=sample_fraction,
                random_seed=seed_counter,
            )
            if seed_counter is not None:
                seed_counter += 1
            trial_qbers.append(sim_res.audit.qber)

        arr = np.array(trial_qbers, dtype=float)
        sweep_results.append(
            {
                "eve_probability": p_eve,
                "eve_percentage": round(p_eve * 100.0, 1),
                "mean_qber": round(float(np.mean(arr)), 2),
                "std_qber": round(float(np.std(arr)), 2),
                "theoretical_ideal_qber": round(25.0 * p_eve, 2),
                "trials": [round(float(x), 2) for x in trial_qbers],
            }
        )

    return sweep_results
