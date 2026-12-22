import React, { useState } from 'react';
import { BarChart3, Play } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { LoadingState } from '../components/LoadingState';
import { NoiseComparisonChart } from '../components/NoiseComparisonChart';
import { QBERChart } from '../components/QBERChart';
import { bb84Api } from '../services/api';
import type { NoiseComparisonResponse, SweepResponse } from '../types/bb84';

export const AnalyticsPage: React.FC = () => {
  const [numQubits, setNumQubits] = useState(256);
  const [trialCount, setTrialCount] = useState(20);
  const [noiseEnabled, setNoiseEnabled] = useState(false);

  const [sweep, setSweep] = useState<SweepResponse | null>(null);
  const [comparison, setComparison] = useState<NoiseComparisonResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRunAnalytics = async () => {
    setError(null);
    setLoading(true);
    try {
      const [sweepRes, compRes] = await Promise.all([
        bb84Api.runSweep({
          num_qubits: numQubits,
          interception_probabilities: [0.0, 0.25, 0.5, 0.75, 1.0],
          trial_count: trialCount,
          noise_enabled: noiseEnabled,
          depolarizing_error: 0.02,
          readout_error: 0.01,
          sample_fraction: 0.25,
          random_seed: null,
        }),
        bb84Api.runNoiseComparison({
          num_qubits: 512,
          depolarizing_error: 0.02,
          readout_error: 0.01,
          sample_fraction: 0.25,
          random_seed: null,
        }),
      ]);
      setSweep(sweepRes);
      setComparison(compRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analytics sweep failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-cyan-400" />
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Monte Carlo QBER Sweep &amp; Noise Benchmarks
              </h2>
              <p className="text-xs text-slate-400">
                Runs real Qiskit Aer trials across 0%, 25%, 50%, 75%, and 100% Eve interception plus 4 channel benchmarks.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRunAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {loading ? 'Running Sweep...' : 'Run Monte Carlo Sweep'}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-slate-300">
              Qubits per Trial (N)
            </label>
            <select
              value={numQubits}
              onChange={(e) => setNumQubits(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100"
            >
              <option value={128}>128 qubits</option>
              <option value={256}>256 qubits</option>
              <option value={512}>512 qubits</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300">
              Trials per Interception Level
            </label>
            <select
              value={trialCount}
              onChange={(e) => setTrialCount(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#080e1a] px-3 py-1.5 text-xs text-slate-100"
            >
              <option value={10}>10 trials</option>
              <option value={20}>20 trials (default)</option>
              <option value={30}>30 trials</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
              <input
                type="checkbox"
                checked={noiseEnabled}
                onChange={(e) => setNoiseEnabled(e.target.checked)}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-cyan-400"
              />
              Include Channel Noise in Sweep (2% Depol, 1% Readout)
            </label>
          </div>
        </div>
      </section>

      {error && <ErrorState message={error} onRetry={handleRunAnalytics} />}

      {loading && (
        <LoadingState
          title="Running Monte Carlo Quantum Sweep..."
          subtitle={`Executing ${trialCount * 5} BB84 simulations on Qiskit AerSimulator. This may take 10–25 seconds.`}
        />
      )}

      {!loading && !sweep && !error && (
        <EmptyState
          title="No Sweep Data Generated Yet"
          description="Click Run Monte Carlo Sweep above to compute actual QBER vs Eve interception curves and compare ideal vs noisy channels."
        />
      )}

      {!loading && sweep && comparison && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <QBERChart sweep={sweep} />
          <NoiseComparisonChart comparison={comparison} />
        </div>
      )}
    </div>
  );
};
