import React, { useState } from 'react';
import { Play } from 'lucide-react';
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
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)]">
          Security Analysis
        </h1>
        <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
          Monte Carlo QBER sweep across Eve interception probabilities and channel noise benchmarks.
        </p>
      </div>

      <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="sweep-qubits"
              className="block text-[12px] font-medium text-[var(--text-primary)]"
            >
              Qubits per trial (N)
            </label>
            <select
              id="sweep-qubits"
              value={numQubits}
              disabled={loading}
              onChange={(e) => setNumQubits(Number(e.target.value))}
              className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-1.5 font-mono text-[12px] text-[var(--text-primary)]"
            >
              <option value={128}>128 qubits</option>
              <option value={256}>256 qubits</option>
              <option value={512}>512 qubits</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sweep-trials"
              className="block text-[12px] font-medium text-[var(--text-primary)]"
            >
              Trials per interception level
            </label>
            <select
              id="sweep-trials"
              value={trialCount}
              disabled={loading}
              onChange={(e) => setTrialCount(Number(e.target.value))}
              className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-1.5 font-mono text-[12px] text-[var(--text-primary)]"
            >
              <option value={10}>10 trials</option>
              <option value={20}>20 trials (default)</option>
              <option value={30}>30 trials</option>
            </select>
          </div>

          <div className="flex items-end pb-1.5">
            <label className="flex cursor-pointer items-center gap-2 text-[12px] text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={noiseEnabled}
                disabled={loading}
                onChange={(e) => setNoiseEnabled(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-[var(--border-strong)] accent-[var(--accent-primary)]"
              />
              Include channel noise (2% depol, 1% readout)
            </label>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
          <span className="text-[12px] text-[var(--text-muted)]">
            Evaluates p_eve ∈ &#123;0%, 25%, 50%, 75%, 100%&#125; plus 4 noise benchmarks.
          </span>
          <button
            type="button"
            onClick={handleRunAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-55"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {loading ? 'Running sweep...' : 'Run sweep'}
          </button>
        </div>
      </section>

      {error && <ErrorState message={error} onRetry={handleRunAnalytics} />}

      {loading && (
        <LoadingState
          title="Running Monte Carlo QBER sweep"
          subtitle={`Executing ${trialCount * 5} BB84 simulations on Qiskit AerSimulator.`}
        />
      )}

      {!loading && !sweep && !error && (
        <EmptyState
          title="No sweep results yet"
          description="Click Run sweep above to compute real QBER vs Eve interception curves and channel noise comparisons."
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
