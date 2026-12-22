import type {
  HealthResponse,
  HistoryDetail,
  HistoryItem,
  NoiseComparisonResponse,
  OTPDecryptResponse,
  OTPEncryptResponse,
  SimulationConfig,
  SimulationResponse,
  SweepResponse,
} from '../types/bb84';

const API_BASE = '/api';

async function requestJson<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const errBody = await response.json();
      if (typeof errBody?.detail === 'string') {
        detail = errBody.detail;
      } else if (Array.isArray(errBody?.detail)) {
        detail = errBody.detail
          .map((e: { msg?: string; loc?: unknown[] }) => e.msg ?? JSON.stringify(e))
          .join('; ');
      }
    } catch {
      // Ignore JSON parse error on non-JSON error responses
    }
    throw new Error(detail);
  }

  return response.json() as Promise<T>;
}

export const bb84Api = {
  health(): Promise<HealthResponse> {
    return requestJson<HealthResponse>(`${API_BASE}/health`);
  },

  simulate(config: SimulationConfig): Promise<SimulationResponse> {
    return requestJson<SimulationResponse>(`${API_BASE}/simulate`, {
      method: 'POST',
      body: JSON.stringify(config),
    });
  },

  runSweep(params: {
    num_qubits: number;
    interception_probabilities: number[];
    trial_count: number;
    noise_enabled: boolean;
    depolarizing_error: number;
    readout_error: number;
    sample_fraction: number;
    random_seed: number | null;
  }): Promise<SweepResponse> {
    return requestJson<SweepResponse>(`${API_BASE}/simulate/sweep`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  runNoiseComparison(params: {
    num_qubits: number;
    depolarizing_error: number;
    readout_error: number;
    sample_fraction: number;
    random_seed: number | null;
  }): Promise<NoiseComparisonResponse> {
    return requestJson<NoiseComparisonResponse>(`${API_BASE}/simulate/noise-comparison`, {
      method: 'POST',
      body: JSON.stringify(params),
    });
  },

  otpEncrypt(simulation_id: string, plaintext: string): Promise<OTPEncryptResponse> {
    return requestJson<OTPEncryptResponse>(`${API_BASE}/otp/encrypt`, {
      method: 'POST',
      body: JSON.stringify({ simulation_id, plaintext }),
    });
  },

  otpDecrypt(simulation_id: string, ciphertext: string): Promise<OTPDecryptResponse> {
    return requestJson<OTPDecryptResponse>(`${API_BASE}/otp/decrypt`, {
      method: 'POST',
      body: JSON.stringify({ simulation_id, ciphertext }),
    });
  },

  getHistory(limit = 50): Promise<HistoryItem[]> {
    return requestJson<HistoryItem[]>(`${API_BASE}/history?limit=${limit}`);
  },

  getHistoryDetail(simulationId: string): Promise<HistoryDetail> {
    return requestJson<HistoryDetail>(`${API_BASE}/history/${simulationId}`);
  },
};
