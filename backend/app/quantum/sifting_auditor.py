"""
Basis Sifting, Sample Verification, and Intrusion Detection Auditor for BB84.

After quantum transmission, Alice and Bob communicate over an authenticated
classical channel:
  1. Basis Sifting: They announce their bases (not their bits) and keep only
     indices where alice_bases[i] == bob_bases[i]. Roughly 50% of qubits survive.
  2. Public Sample Verification: They randomly select a fraction (default 25%)
     of the sifted key bits and publicly compare them to estimate the Quantum
     Bit Error Rate (QBER):
       QBER = (mismatched_sampled_bits / total_sampled_bits) * 100
     All publicly revealed bits are permanently discarded from the final key.
  3. Intrusion Detection: Using the Shor-Preskill reference threshold of 11%
     (educational benchmark from the Quantum Computing Projects Handbook):
       - QBER < 11.0%  -> ACCEPT / SAFE TO DISTILL
       - QBER >= 11.0% -> ABORT / INTRUSION DETECTED
     Boundary condition: exactly 11.0% is treated as ABORT / INTRUSION DETECTED
     (fail-closed). Note: In real-world QKD, security proofs require finite-key
     analysis, privacy amplification, and error correction beyond a single 11%
     cutoff.
"""

from __future__ import annotations

from dataclasses import dataclass
import math
import numpy as np

QBER_THRESHOLD_PERCENT: float = 11.0


@dataclass
class SiftingResult:
    alice_sifted_key: list[int]
    bob_sifted_key: list[int]
    sifted_indices: list[int]
    sifted_key_length: int


@dataclass
class SampleVerificationResult:
    sampled_indices: list[int]
    sample_size: int
    num_errors: int
    qber: float
    alice_final_key: list[int]
    bob_final_key: list[int]
    final_key_length: int


@dataclass
class SecurityAuditResult:
    qber: float
    qber_ci_lower: float
    qber_ci_upper: float
    qber_threshold: float
    sample_size: int
    num_errors: int
    intrusion_detected: bool
    security_verdict: str  # "SAFE" or "ABORT"
    verdict_label: str     # "ACCEPT / SAFE TO DISTILL" or "ABORT / INTRUSION DETECTED"
    reason: str


def sift_keys(
    alice_bases: np.ndarray | list[int],
    bob_bases: np.ndarray | list[int],
    alice_bits: np.ndarray | list[int],
    bob_bits: np.ndarray | list[int],
) -> SiftingResult:
    """Keep only bit positions where Alice and Bob chose the same basis."""
    if not (len(alice_bases) == len(bob_bases) == len(alice_bits) == len(bob_bits)):
        raise ValueError("All input arrays must have the same length.")

    sifted_indices: list[int] = []
    alice_sifted: list[int] = []
    bob_sifted: list[int] = []

    for i in range(len(alice_bases)):
        if int(alice_bases[i]) == int(bob_bases[i]):
            sifted_indices.append(i)
            alice_sifted.append(int(alice_bits[i]))
            bob_sifted.append(int(bob_bits[i]))

    return SiftingResult(
        alice_sifted_key=alice_sifted,
        bob_sifted_key=bob_sifted,
        sifted_indices=sifted_indices,
        sifted_key_length=len(sifted_indices),
    )


def sample_bits(
    alice_sifted_key: list[int],
    bob_sifted_key: list[int],
    sample_fraction: float = 0.25,
    rng: np.random.Generator | None = None,
) -> SampleVerificationResult:
    """
    Randomly sample a subset of sifted key bits for public QBER estimation,
    then remove all sampled bits from both Alice's and Bob's final keys.
    """
    if len(alice_sifted_key) != len(bob_sifted_key):
        raise ValueError("Alice and Bob sifted keys must have the same length.")
    if not (0.0 <= sample_fraction <= 1.0):
        raise ValueError("sample_fraction must be between 0.0 and 1.0.")

    if rng is None:
        rng = np.random.default_rng()

    n_sifted = len(alice_sifted_key)
    if n_sifted == 0 or sample_fraction == 0.0:
        return SampleVerificationResult(
            sampled_indices=[],
            sample_size=0,
            num_errors=0,
            qber=0.0,
            alice_final_key=list(alice_sifted_key),
            bob_final_key=list(bob_sifted_key),
            final_key_length=n_sifted,
        )

    sample_size = int(round(n_sifted * sample_fraction))
    if sample_size == 0 and sample_fraction > 0.0:
        sample_size = 1
    sample_size = min(sample_size, n_sifted)

    sampled_idx_arr = rng.choice(n_sifted, size=sample_size, replace=False)
    sampled_set = set(int(i) for i in sampled_idx_arr)
    sampled_indices = sorted(sampled_set)

    num_errors = sum(
        1 for i in sampled_indices if alice_sifted_key[i] != bob_sifted_key[i]
    )
    qber = (num_errors / sample_size) * 100.0

    alice_final = [
        alice_sifted_key[i] for i in range(n_sifted) if i not in sampled_set
    ]
    bob_final = [
        bob_sifted_key[i] for i in range(n_sifted) if i not in sampled_set
    ]

    return SampleVerificationResult(
        sampled_indices=sampled_indices,
        sample_size=sample_size,
        num_errors=num_errors,
        qber=round(qber, 4),
        alice_final_key=alice_final,
        bob_final_key=bob_final,
        final_key_length=len(alice_final),
    )


def wilson_confidence_interval(
    num_errors: int,
    sample_size: int,
    z: float = 1.96,
) -> tuple[float, float]:
    """
    Compute the 95% Wilson score confidence interval (in %) for QBER.

    Wilson intervals remain well-behaved for small samples and 0% observed error.
    """
    if sample_size <= 0:
        return 0.0, 100.0
    p = num_errors / sample_size
    z2 = z * z
    denom = 1.0 + z2 / sample_size
    center = (p + z2 / (2.0 * sample_size)) / denom
    half_width = (
        z * math.sqrt((p * (1.0 - p) + z2 / (4.0 * sample_size)) / sample_size)
    ) / denom
    lower = max(0.0, (center - half_width) * 100.0)
    upper = min(100.0, (center + half_width) * 100.0)
    return round(lower, 2), round(upper, 2)


def audit_security(
    qber: float,
    sample_size: int,
    num_errors: int,
    threshold: float = QBER_THRESHOLD_PERCENT,
) -> SecurityAuditResult:
    """
    Evaluate QBER against the 11% Shor-Preskill reference threshold.

    Boundary rule: QBER < threshold -> SAFE; QBER >= threshold -> ABORT.
    If sample_size == 0, abort because no verification bits were checked.
    """
    ci_lower, ci_upper = wilson_confidence_interval(num_errors, sample_size)

    if sample_size == 0:
        return SecurityAuditResult(
            qber=qber,
            qber_ci_lower=0.0,
            qber_ci_upper=100.0,
            qber_threshold=threshold,
            sample_size=0,
            num_errors=0,
            intrusion_detected=True,
            security_verdict="ABORT",
            verdict_label="ABORT / INSUFFICIENT SAMPLE",
            reason=(
                "Verification sample size is 0; QBER cannot be estimated. "
                "Session aborted to prevent unverified key usage."
            ),
        )

    if qber >= threshold:
        return SecurityAuditResult(
            qber=qber,
            qber_ci_lower=ci_lower,
            qber_ci_upper=ci_upper,
            qber_threshold=threshold,
            sample_size=sample_size,
            num_errors=num_errors,
            intrusion_detected=True,
            security_verdict="ABORT",
            verdict_label="ABORT / INTRUSION DETECTED",
            reason=(
                f"Observed QBER ({qber:.2f}%, 95% CI [{ci_lower:.2f}%, {ci_upper:.2f}%]) "
                f"meets or exceeds the {threshold:.1f}% Shor-Preskill reference threshold "
                f"({num_errors}/{sample_size} verification bits mismatched). Potential "
                f"eavesdropper or excessive channel noise detected; key discarded."
            ),
        )

    return SecurityAuditResult(
        qber=qber,
        qber_ci_lower=ci_lower,
        qber_ci_upper=ci_upper,
        qber_threshold=threshold,
        sample_size=sample_size,
        num_errors=num_errors,
        intrusion_detected=False,
        security_verdict="SAFE",
        verdict_label="ACCEPT / SAFE TO DISTILL",
        reason=(
            f"Observed QBER ({qber:.2f}%, 95% CI [{ci_lower:.2f}%, {ci_upper:.2f}%]) "
            f"is below the {threshold:.1f}% Shor-Preskill reference threshold "
            f"({num_errors}/{sample_size} verification bits mismatched). "
            f"Remaining bits form a simulated demonstration key (without error correction or privacy amplification)."
        ),
    )
