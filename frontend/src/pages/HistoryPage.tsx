import React, { useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { SimulationHistoryTable } from '../components/SimulationHistoryTable';
import { bb84Api } from '../services/api';
import type { HistoryDetail, HistoryItem } from '../types/bb84';

interface HistoryPageProps {
  history: HistoryItem[];
  loading: boolean;
  onRefresh: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  history,
  loading,
  onRefresh,
}) => {
  const [selectedDetail, setSelectedDetail] = useState<HistoryDetail | null>(null);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const handleInspect = async (simulationId: string) => {
    setDetailError(null);
    setLoadingDetail(true);
    try {
      const detail = await bb84Api.getHistoryDetail(simulationId);
      setSelectedDetail(detail);
    } catch (err) {
      setDetailError(err instanceof Error ? err.message : 'Failed to load details');
    } finally {
      setLoadingDetail(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)]">
            Simulation History
          </h1>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Persistent SQLite audit log of simulation parameters and QBER outcomes. Secret keys are never stored.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {detailError && <ErrorState message={detailError} />}

      {history.length === 0 ? (
        <EmptyState
          title="No simulation history"
          description="Run simulations in the BB84 Simulator to populate the audit log."
        />
      ) : (
        <SimulationHistoryTable items={history} onInspect={handleInspect} />
      )}

      {/* Detail Modal */}
      {(selectedDetail || loadingDetail) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Simulation details"
        >
          <div className="w-full max-w-lg rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-lg">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Simulation Audit Detail
              </h2>
              <button
                type="button"
                onClick={() => setSelectedDetail(null)}
                aria-label="Close detail dialog"
                className="rounded p-1 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {loadingDetail ? (
              <p className="py-6 text-[13px] text-[var(--text-secondary)]">
                Loading simulation details...
              </p>
            ) : (
              selectedDetail && (
                <div className="mt-4 space-y-4 text-[12px]">
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                    <div>
                      <dt className="text-[var(--text-muted)]">Simulation ID</dt>
                      <dd className="font-mono text-[var(--text-primary)]">
                        {selectedDetail.simulation_id}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Timestamp</dt>
                      <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                        {new Date(selectedDetail.created_at).toLocaleString()}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Qubits / Sifted / Final</dt>
                      <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                        {selectedDetail.num_qubits} / {selectedDetail.sifted_key_length} /{' '}
                        {selectedDetail.final_key_length}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Verification Sample</dt>
                      <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                        {selectedDetail.verification_sample_size} bits (
                        {selectedDetail.verification_errors} errors)
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">QBER / Threshold</dt>
                      <dd
                        className="font-mono font-semibold tabular-nums"
                        style={{
                          color: selectedDetail.intrusion_detected
                            ? 'var(--status-error)'
                            : 'var(--status-success)',
                        }}
                      >
                        {selectedDetail.qber.toFixed(2)}% / {selectedDetail.qber_threshold}%
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[var(--text-muted)]">Channel Mode</dt>
                      <dd className="font-mono text-[var(--text-primary)]">
                        {selectedDetail.channel_mode}
                      </dd>
                    </div>
                  </dl>

                  <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3">
                    <p className="font-medium text-[var(--text-primary)]">
                      {selectedDetail.verdict_label}
                    </p>
                    <p className="mt-1 text-[var(--text-secondary)]">
                      {selectedDetail.verdict_reason}
                    </p>
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
};
