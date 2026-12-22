"""
Alice's Quantum State Encoder for the BB84 QKD Protocol.

In BB84, Alice encodes each classical bit (0 or 1) into a single qubit
using one of two conjugate bases:
  - Basis 0 (Z-basis / Computational basis):
      * Bit 0 -> |0> (default initial state)
      * Bit 1 -> |1> (apply Pauli-X gate)
  - Basis 1 (X-basis / Hadamard basis):
      * Bit 0 -> |+> (apply Hadamard H gate to |0>)
      * Bit 1 -> |-> (apply X gate, then H gate)

Each transmitted qubit is represented by its own 1-qubit, 1-classical-bit
QuantumCircuit, executed with 1 shot to mirror real single-photon transmission.
"""

from __future__ import annotations

import numpy as np
from qiskit import QuantumCircuit


def generate_alice_bits_and_bases(
    num_qubits: int,
    rng: np.random.Generator,
) -> tuple[np.ndarray, np.ndarray]:
    """Generate Alice's random classical bits and random encoding bases."""
    if num_qubits < 1:
        raise ValueError("num_qubits must be at least 1.")
    alice_bits = rng.integers(0, 2, size=num_qubits, dtype=np.int8)
    alice_bases = rng.integers(0, 2, size=num_qubits, dtype=np.int8)
    return alice_bits, alice_bases


def encode_message(
    bits: np.ndarray | list[int],
    bases: np.ndarray | list[int],
) -> list[QuantumCircuit]:
    """
    Encode Alice's classical bits into a list of single-qubit QuantumCircuits.

    One QuantumCircuit(1, 1) is created per qubit so each photon is simulated
    individually rather than as repeated shots of a single circuit.
    """
    if len(bits) != len(bases):
        raise ValueError("bits and bases must have the same length.")

    circuits: list[QuantumCircuit] = []
    for idx, (bit, basis) in enumerate(zip(bits, bases)):
        qc = QuantumCircuit(1, 1, name=f"q_{idx}")
        if int(basis) == 0:
            # Z-basis: |0> for bit 0, |1> for bit 1
            if int(bit) == 1:
                qc.x(0)
            else:
                # Explicit identity gate represents channel transmission so
                # depolarizing channel noise can act on |0> states as well.
                qc.id(0)
        elif int(basis) == 1:
            # X-basis: |+> for bit 0, |-> for bit 1
            if int(bit) == 1:
                qc.x(0)
            qc.h(0)
        else:
            raise ValueError(f"Invalid basis value {basis}; expected 0 (Z) or 1 (X).")

        # Barrier prevents Qiskit's transpiler from cancelling Alice's H gate
        # with Bob's measurement H gate when both use the X-basis.
        qc.barrier()
        circuits.append(qc)

    return circuits
