"""
Quantum Channel Noise Modeling using Qiskit Aer.

This module builds an educational Qiskit Aer NoiseModel supporting:
  1. Single-qubit Depolarizing Noise:
     With probability p_depol, a transmitted qubit's state is replaced by the
     maximally mixed state I/2, introducing random bit/phase errors.
  2. Symmetric Readout Error:
     With probability p_readout, Bob's (or Eve's) classical measurement outcome
     is flipped (0 -> 1 or 1 -> 0).

Assumptions & Limitations:
  - This is an educational noise model applied uniformly to single-qubit gates
    ('id', 'x', 'h') and measurement operations.
  - Real optical fiber QKD also experiences photon loss (attenuation), dark
    counts, and timing jitter, which are omitted here for clarity.
"""

from __future__ import annotations

from qiskit_aer import AerSimulator
from qiskit_aer.noise import NoiseModel, ReadoutError, depolarizing_error


def build_noise_model(
    depolarizing_prob: float = 0.0,
    readout_prob: float = 0.0,
) -> NoiseModel | None:
    """
    Construct a Qiskit Aer NoiseModel from depolarizing and readout error rates.

    Returns None when both probabilities are 0 (ideal noiseless channel).
    """
    if not (0.0 <= depolarizing_prob <= 1.0):
        raise ValueError("depolarizing_prob must be between 0.0 and 1.0.")
    if not (0.0 <= readout_prob <= 1.0):
        raise ValueError("readout_prob must be between 0.0 and 1.0.")

    if depolarizing_prob == 0.0 and readout_prob == 0.0:
        return None

    noise_model = NoiseModel()

    if depolarizing_prob > 0.0:
        depol_err = depolarizing_error(depolarizing_prob, 1)
        noise_model.add_all_qubit_quantum_error(depol_err, ["id", "x", "h"])

    if readout_prob > 0.0:
        p = readout_prob
        readout_err = ReadoutError([[1.0 - p, p], [p, 1.0 - p]])
        noise_model.add_all_qubit_readout_error(readout_err)

    return noise_model


def create_simulator(
    noise_enabled: bool = False,
    depolarizing_prob: float = 0.0,
    readout_prob: float = 0.0,
) -> AerSimulator:
    """Create an ideal or noisy Qiskit AerSimulator instance."""
    if not noise_enabled:
        return AerSimulator()

    noise_model = build_noise_model(
        depolarizing_prob=depolarizing_prob,
        readout_prob=readout_prob,
    )
    if noise_model is None:
        return AerSimulator()
    return AerSimulator(noise_model=noise_model)
