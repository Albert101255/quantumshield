export interface SimulationConfig {
  num_qubits: number;
  eve_probability: number;
  noise_enabled: boolean;
  depolarizing_error: number;
  readout_error: number;
  sample_fraction: number;
  random_seed: number | null;
}

export interface BitSummary {
  zeros: number;
  ones: number;
  total: number;
}

export interface BasisSummary {
  z_basis: number;
  x_basis: number;
  total: number;
}

export interface EveSummary {
  enabled: boolean;
  configured_probability: number;
  intercepted_count: number;
  actual_interception_rate: number;
}

export interface BitComparisonSummary {
  sifted_total: number;
  sifted_matching: number;
  sifted_mismatched: number;
  sample_size: number;
  sample_matching: number;
  sample_mismatched: number;
}

export interface QubitPreviewRow {
  index: number;
  alice_bit: number;
  alice_basis: string;
  eve_intercepted: boolean;
  eve_basis: string | null;
  bob_basis: string;
  bob_bit: number;
  bases_match: boolean;
  bit_match: boolean;
  used_for_verification: boolean;
}

export interface ProtocolSummary {
  transmitted_qubits: number;
  basis_matched_sifted: number;
  verification_bits_removed: number;
  final_remaining_key_bits: number;
  sifting_efficiency_percent: number;
}

export interface SimulationResponse {
  simulation_id: string;
  created_at: string;
  num_qubits: number;
  eve_probability: number;
  noise_enabled: boolean;
  depolarizing_error: number;
  readout_error: number;
  sample_fraction: number;
  random_seed: number | null;
  channel_mode: string;
  alice_bits_summary: BitSummary;
  alice_bases_summary: BasisSummary;
  bob_bases_summary: BasisSummary;
  eve_summary: EveSummary;
  bit_comparison_summary: BitComparisonSummary;
  sifted_key_length: number;
  verification_sample_size: number;
  verification_errors: number;
  qber: number;
  qber_ci_lower: number;
  qber_ci_upper: number;
  qber_threshold: number;
  intrusion_detected: boolean;
  security_verdict: 'SAFE' | 'ABORT';
  verdict_label: string;
  verdict_reason: string;
  final_key_length: number;
  otp_eligible: boolean;
  protocol_summary: ProtocolSummary;
  qubit_preview: QubitPreviewRow[];
  execution_time_ms: number;
}

export interface SweepPoint {
  eve_probability: number;
  eve_percentage: number;
  mean_qber: number;
  std_qber: number;
  theoretical_ideal_qber: number;
  trials: number[];
}

export interface SweepResponse {
  num_qubits: number;
  trial_count: number;
  noise_enabled: boolean;
  qber_threshold: number;
  points: SweepPoint[];
  execution_time_ms: number;
}

export interface NoiseScenarioPoint {
  scenario: string;
  qber: number;
  final_key_length: number;
  intrusion_detected: boolean;
  security_verdict: string;
}

export interface NoiseComparisonResponse {
  num_qubits: number;
  qber_threshold: number;
  scenarios: NoiseScenarioPoint[];
}

export interface OTPEncryptResponse {
  simulation_id: string;
  ciphertext: string;
  key_bits_used_count: number;
  key_bits_used_preview: string;
  remaining_key_length: number;
  encryption_status: string;
}

export interface OTPDecryptResponse {
  simulation_id: string;
  decrypted_plaintext: string;
  decryption_status: string;
}

export interface HistoryItem {
  simulation_id: string;
  created_at: string;
  num_qubits: number;
  eve_probability: number;
  noise_enabled: boolean;
  depolarizing_error: number;
  readout_error: number;
  channel_mode: string;
  qber: number;
  sifted_key_length: number;
  final_key_length: number;
  intrusion_detected: boolean;
  security_verdict: 'SAFE' | 'ABORT';
  verdict_label: string;
  execution_time_ms: number;
}

export interface HistoryDetail extends HistoryItem {
  sample_fraction: number;
  random_seed: number | null;
  verification_sample_size: number;
  verification_errors: number;
  qber_threshold: number;
  verdict_reason: string;
  protocol_summary: ProtocolSummary;
}

export interface HealthResponse {
  status: string;
  app_name: string;
  version: string;
  qiskit_version: string;
  qiskit_aer_version: string;
}
