"""
Eve's Intercept-Resend Attack Simulator for BB84.

In an intercept-resend attack:
  1. For each transmitted qubit, Eve intercepts it with probability p_eve.
  2. She randomly guesses a measurement basis (Z or X).
  3. She measures the qubit in her chosen basis. Because quantum measurement
     collapses the state, if Eve guesses the wrong basis (50% of the time),
     she destroys Alice's original superposition.
  4. Eve prepares a fresh replacement qubit in the state corresponding to her
     measurement outcome and chosen basis, and forwards it to Bob.

When Alice and Bob later compare bases and keep matching ones, any qubit
intercepted by Eve in the wrong basis has a 50% chance of flipping Bob's bit.
Therefore: 0.5 (wrong basis) * 0.5 (bit flip) = 25% error rate per intercepted
qubit -> expected QBER ≈ 25% * p_eve on an ideal channel.
"""

from __future__ import annotations

from dataclasses import dataclass
import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator


@dataclass
class InterceptionLog:
    """Record of Eve's intercept-resend actions for visualization & analysis."""

    intercepted_indices: list[int]
    eve_bases: list[int | None]
    eve_measured_bits: list[int | None]
    total_intercepted: int
    interception_rate: float


def intercept_resend(
    circuits: list[QuantumCircuit],
    p_eve: float,
    simulator: AerSimulator | None = None,
    rng: np.random.Generator | None = None,
    seed_simulator: int | None = None,
) -> tuple[list[QuantumCircuit], InterceptionLog]:
    """
    Simulate Eve's intercept-resend attack on a list of single-qubit circuits.

    Each intercepted qubit is measured in a random Z/X basis using 1 shot on
    AerSimulator, then re-encoded into a fresh QuantumCircuit forwarded to Bob.
    """
    if not (0.0 <= p_eve <= 1.0):
        raise ValueError("p_eve must be between 0.0 and 1.0.")

    n = len(circuits)
    if rng is None:
        rng = np.random.default_rng()
    if simulator is None:
        simulator = AerSimulator()

    if p_eve == 0.0 or n == 0:
        return list(circuits), InterceptionLog(
            intercepted_indices=[],
            eve_bases=[None] * n,
            eve_measured_bits=[None] * n,
            total_intercepted=0,
            interception_rate=0.0,
        )

    # Decide which qubits Eve intercepts
    if p_eve == 1.0:
        intercept_mask = np.ones(n, dtype=bool)
    else:
        intercept_mask = rng.random(size=n) < p_eve

    intercepted_indices = np.where(intercept_mask)[0].tolist()
    eve_bases_full: list[int | None] = [None] * n
    eve_bits_full: list[int | None] = [None] * n

    if not intercepted_indices:
        return list(circuits), InterceptionLog(
            intercepted_indices=[],
            eve_bases=eve_bases_full,
            eve_measured_bits=eve_bits_full,
            total_intercepted=0,
            interception_rate=0.0,
        )

    # Prepare Eve's measurement circuits for intercepted qubits
    eve_measure_circuits: list[QuantumCircuit] = []
    chosen_bases = rng.integers(0, 2, size=len(intercepted_indices), dtype=np.int8)

    for idx, eve_basis in zip(intercepted_indices, chosen_bases):
        eve_bases_full[idx] = int(eve_basis)
        qc = circuits[idx].copy()
        if int(eve_basis) == 1:
            qc.h(0)
        qc.measure(0, 0)
        eve_measure_circuits.append(qc)

    # Batch-execute Eve's 1-shot measurements
    transpiled = transpile(eve_measure_circuits, simulator, optimization_level=0)
    run_kwargs = {"shots": 1}
    if seed_simulator is not None:
        run_kwargs["seed_simulator"] = int(seed_simulator)
    result = simulator.run(transpiled, **run_kwargs).result()

    # Construct replacement circuits forwarded to Bob
    forwarded_circuits = list(circuits)
    for batch_i, orig_idx in enumerate(intercepted_indices):
        counts = result.get_counts(batch_i)
        measured_bit = int(next(iter(counts.keys())))
        eve_bits_full[orig_idx] = measured_bit
        eve_basis = eve_bases_full[orig_idx]

        # Eve prepares a fresh qubit in her measured state & basis
        fresh_qc = QuantumCircuit(1, 1, name=f"eve_q_{orig_idx}")
        if eve_basis == 0:
            if measured_bit == 1:
                fresh_qc.x(0)
            else:
                fresh_qc.id(0)
        else:
            if measured_bit == 1:
                fresh_qc.x(0)
            fresh_qc.h(0)
        fresh_qc.barrier()
        forwarded_circuits[orig_idx] = fresh_qc

    log = InterceptionLog(
        intercepted_indices=intercepted_indices,
        eve_bases=eve_bases_full,
        eve_measured_bits=eve_bits_full,
        total_intercepted=len(intercepted_indices),
        interception_rate=len(intercepted_indices) / n,
    )
    return forwarded_circuits, log
