"""Pydantic request and response schemas for QuantumShield API."""

from __future__ import annotations

from datetime import datetime
from pydantic import BaseModel, Field


class SimulationRequest(BaseModel):
    num_qubits: int = Field(default=512, ge=64, le=4096)
    eve_probability: float = Field(default=0.0, ge=0.0, le=1.0)
    noise_enabled: bool = Field(default=False)
    depolarizing_error: float = Field(default=0.02, ge=0.0, le=0.5)
    readout_error: float = Field(default=0.01, ge=0.0, le=0.5)
    sample_fraction: float = Field(default=0.25, ge=0.05, le=0.5)
    random_seed: int | None = Field(default=None, ge=0, le=2**31 - 1)


class BitSummary(BaseModel):
    zeros: int
    ones: int
    total: int


class BasisSummary(BaseModel):
    z_basis: int
    x_basis: int
    total: int


class EveSummary(BaseModel):
    enabled: bool
    configured_probability: float
    intercepted_count: int
    actual_interception_rate: float


class BitComparisonSummary(BaseModel):
    sifted_total: int
    sifted_matching: int
    sifted_mismatched: int
    sample_size: int
    sample_matching: int
    sample_mismatched: int


class QubitPreviewRow(BaseModel):
    index: int
    alice_bit: int
    alice_basis: str
    eve_intercepted: bool
    eve_basis: str | None
    bob_basis: str
    bob_bit: int
    bases_match: bool
    bit_match: bool
    used_for_verification: bool


class ProtocolSummary(BaseModel):
    transmitted_qubits: int
    basis_matched_sifted: int
    verification_bits_removed: int
    final_remaining_key_bits: int
    sifting_efficiency_percent: float


class SimulationResponse(BaseModel):
    simulation_id: str
    created_at: datetime
    num_qubits: int
    eve_probability: float
    noise_enabled: bool
    depolarizing_error: float
    readout_error: float
    sample_fraction: float
    random_seed: int | None
    channel_mode: str

    alice_bits_summary: BitSummary
    alice_bases_summary: BasisSummary
    bob_bases_summary: BasisSummary
    eve_summary: EveSummary
    bit_comparison_summary: BitComparisonSummary

    sifted_key_length: int
    verification_sample_size: int
    verification_errors: int
    qber: float
    qber_ci_lower: float
    qber_ci_upper: float
    qber_threshold: float
    intrusion_detected: bool
    security_verdict: str
    verdict_label: str
    verdict_reason: str
    final_key_length: int
    otp_eligible: bool

    protocol_summary: ProtocolSummary
    qubit_preview: list[QubitPreviewRow]
    execution_time_ms: float


class SweepRequest(BaseModel):
    num_qubits: int = Field(default=256, ge=64, le=1024)
    interception_probabilities: list[float] = Field(
        default=[0.0, 0.25, 0.5, 0.75, 1.0], min_length=2, max_length=10
    )
    trial_count: int = Field(default=20, ge=3, le=50)
    noise_enabled: bool = Field(default=False)
    depolarizing_error: float = Field(default=0.02, ge=0.0, le=0.5)
    readout_error: float = Field(default=0.01, ge=0.0, le=0.5)
    sample_fraction: float = Field(default=0.25, ge=0.05, le=0.5)
    random_seed: int | None = Field(default=None, ge=0, le=2**31 - 1)


class SweepPoint(BaseModel):
    eve_probability: float
    eve_percentage: float
    mean_qber: float
    std_qber: float
    theoretical_ideal_qber: float
    trials: list[float]


class SweepResponse(BaseModel):
    num_qubits: int
    trial_count: int
    noise_enabled: bool
    qber_threshold: float
    points: list[SweepPoint]
    execution_time_ms: float


class NoiseComparisonRequest(BaseModel):
    num_qubits: int = Field(default=512, ge=64, le=2048)
    depolarizing_error: float = Field(default=0.02, ge=0.0, le=0.5)
    readout_error: float = Field(default=0.01, ge=0.0, le=0.5)
    sample_fraction: float = Field(default=0.25, ge=0.05, le=0.5)
    random_seed: int | None = Field(default=None, ge=0, le=2**31 - 1)


class NoiseScenarioPoint(BaseModel):
    scenario: str
    qber: float
    final_key_length: int
    intrusion_detected: bool
    security_verdict: str


class NoiseComparisonResponse(BaseModel):
    num_qubits: int
    qber_threshold: float
    scenarios: list[NoiseScenarioPoint]


class OTPEncryptRequest(BaseModel):
    simulation_id: str
    plaintext: str = Field(..., min_length=1, max_length=256)


class OTPEncryptResponse(BaseModel):
    simulation_id: str
    ciphertext: str
    key_bits_used_count: int
    key_bits_used_preview: str
    remaining_key_length: int
    encryption_status: str


class OTPDecryptRequest(BaseModel):
    simulation_id: str
    ciphertext: str = Field(..., min_length=1)


class OTPDecryptResponse(BaseModel):
    simulation_id: str
    decrypted_plaintext: str
    decryption_status: str


class HistoryItem(BaseModel):
    simulation_id: str
    created_at: datetime
    num_qubits: int
    eve_probability: float
    noise_enabled: bool
    depolarizing_error: float
    readout_error: float
    channel_mode: str
    qber: float
    sifted_key_length: int
    final_key_length: int
    intrusion_detected: bool
    security_verdict: str
    verdict_label: str
    execution_time_ms: float


class HistoryDetail(HistoryItem):
    sample_fraction: float
    random_seed: int | None
    verification_sample_size: int
    verification_errors: int
    qber_threshold: float
    verdict_reason: str
    protocol_summary: ProtocolSummary


class HealthResponse(BaseModel):
    status: str
    app_name: str
    version: str
    qiskit_version: str
    qiskit_aer_version: str
