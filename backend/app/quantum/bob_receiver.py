"""
Bob's Quantum Receiver for the BB84 QKD Protocol.

Bob independently generates random measurement bases (Z=0 or X=1) for each
incoming qubit:
  - Z-basis (0): measure directly in the computational basis.
  - X-basis (1): apply a Hadamard (H) gate before measuring, rotating |+> -> |0>
    and |-> -> |1>.

Each qubit circuit is executed with shots=1 on Qiskit AerSimulator (ideal or
noisy), batched for performance.
"""

from __future__ import annotations

import numpy as np
from qiskit import QuantumCircuit, transpile
from qiskit_aer import AerSimulator


def generate_bob_bases(
    num_qubits: int,
    rng: np.random.Generator,
) -> np.ndarray:
    """Generate Bob's independent random measurement bases (0=Z, 1=X)."""
    if num_qubits < 1:
        raise ValueError("num_qubits must be at least 1.")
    return rng.integers(0, 2, size=num_qubits, dtype=np.int8)


def measure_message(
    circuits: list[QuantumCircuit],
    bob_bases: np.ndarray | list[int],
    simulator: AerSimulator | None = None,
    seed_simulator: int | None = None,
) -> np.ndarray:
    """
    Measure each incoming qubit circuit in Bob's chosen basis using 1 shot.

    Returns a NumPy array of Bob's measured classical bits (0 or 1).
    """
    if len(circuits) != len(bob_bases):
        raise ValueError("circuits and bob_bases must have the same length.")

    if len(circuits) == 0:
        return np.array([], dtype=np.int8)

    if simulator is None:
        simulator = AerSimulator()

    measure_circuits: list[QuantumCircuit] = []
    for qc, basis in zip(circuits, bob_bases):
        m_qc = qc.copy()
        if int(basis) == 1:
            m_qc.h(0)
        elif int(basis) != 0:
            raise ValueError(f"Invalid basis value {basis}; expected 0 (Z) or 1 (X).")
        m_qc.measure(0, 0)
        measure_circuits.append(m_qc)

    transpiled = transpile(measure_circuits, simulator, optimization_level=0)
    run_kwargs = {"shots": 1}
    if seed_simulator is not None:
        run_kwargs["seed_simulator"] = int(seed_simulator)

    result = simulator.run(transpiled, **run_kwargs).result()

    bob_bits = np.empty(len(circuits), dtype=np.int8)
    for i in range(len(circuits)):
        counts = result.get_counts(i)
        bob_bits[i] = int(next(iter(counts.keys())))

    return bob_bits
