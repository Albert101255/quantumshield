import React from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { EmptyState } from '../components/EmptyState';
import { SimulationHistoryTable } from '../components/SimulationHistoryTable';
import type { HistoryItem } from '../types/bb84';

interface DashboardPageProps {
  history: HistoryItem[];
  loadingHistory: boolean;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  history,
  loadingHistory,
}) => {
  const latest = history[0] ?? null;

  // Prepare chronological QBER trend from actual history (up to 15 most recent)
  const trendData = [...history]
    .slice(0, 15)
    .reverse()
    .map((item, idx) => ({
      run: `#${idx + 1}`,
      qber: Number(item.qber.toFixed(2)),
      eve: Math.round(item.eve_probability * 100),
    }));

  // Scenario summary counts from actual history
  const scenarioCounts = [
    {
      category: 'Ideal (No Eve)',
      count: history.filter((h) => !h.noise_enabled && h.eve_probability === 0).length,
    },
    {
      category: 'Noisy (No Eve)',
      count: history.filter((h) => h.noise_enabled && h.eve_probability === 0).length,
    },
    {
      category: 'Eve Active',
      count: history.filter((h) => h.eve_probability > 0).length,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)]">
            Overview
          </h1>
          <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
            Quantum key distribution telemetry, recent QBER measurements, and intrusion audit status.
          </p>
        </div>

        <Link
          to="/workspace"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
        >
          <Plus className="h-4 w-4" />
          New simulation
        </Link>
      </div>

      {/* 4 Compact Metric Panels */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5">
          <p className="text-[12px] font-medium text-[var(--text-secondary)]">
            Total simulations
          </p>
          <p className="mt-1.5 font-mono text-[24px] font-semibold leading-tight tabular-nums text-[var(--text-primary)]">
            {history.length}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Recorded in SQLite
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5">
          <p className="text-[12px] font-medium text-[var(--text-secondary)]">
            Latest QBER
          </p>
          <p
            className="mt-1.5 font-mono text-[24px] font-semibold leading-tight tabular-nums"
            style={{
              color: latest
                ? latest.intrusion_detected
                  ? 'var(--status-error)'
                  : 'var(--status-success)'
                : 'var(--text-primary)',
            }}
          >
            {latest ? `${latest.qber.toFixed(2)}%` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Threshold: 11.0%
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5">
          <p className="text-[12px] font-medium text-[var(--text-secondary)]">
            Latest sifted key length
          </p>
          <p className="mt-1.5 font-mono text-[24px] font-semibold leading-tight tabular-nums text-[var(--text-primary)]">
            {latest ? `${latest.sifted_key_length}` : '—'}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {latest ? `${latest.final_key_length} final bits` : 'No runs yet'}
          </p>
        </div>

        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5">
          <p className="text-[12px] font-medium text-[var(--text-secondary)]">
            Latest security verdict
          </p>
          <p
            className="mt-1.5 font-mono text-[20px] font-semibold leading-tight"
            style={{
              color: latest
                ? latest.intrusion_detected
                  ? 'var(--status-error)'
                  : 'var(--status-success)'
                : 'var(--text-muted)',
            }}
          >
            {latest ? latest.security_verdict : 'PENDING'}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {latest ? `Eve ${Math.round(latest.eve_probability * 100)}%` : 'Awaiting run'}
          </p>
        </div>
      </section>

      {loadingHistory ? (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 text-[13px] text-[var(--text-secondary)]">
          Loading simulation records...
        </div>
      ) : history.length === 0 ? (
        <EmptyState
          title="No simulations recorded yet"
          description="Run your first BB84 quantum key distribution simulation to inspect QBER measurements, key sifting metrics, and intrusion detection verdicts."
          action={
            <Link
              to="/workspace"
              className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-primary)] px-3.5 py-2 text-[13px] font-medium text-white hover:bg-[var(--accent-primary-hover)]"
            >
              Run first simulation
            </Link>
          }
        />
      ) : (
        <>
          {/* Middle Row: Recent Activity + Latest Security Analysis */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <div className="space-y-2.5 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                  Recent simulation activity
                </h2>
                <Link
                  to="/history"
                  className="text-[12px] font-medium text-[var(--accent-primary)] hover:underline"
                >
                  View all
                </Link>
              </div>
              <SimulationHistoryTable items={history.slice(0, 5)} compact />
            </div>

            <div className="space-y-2.5">
              <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
                Latest security analysis
              </h2>
              {latest && (
                <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
                  <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
                    <span className="text-[12px] font-medium text-[var(--text-secondary)]">
                      Audit Verdict
                    </span>
                    <span
                      className="rounded px-2 py-0.5 font-mono text-[11px] font-semibold"
                      style={{
                        color: latest.intrusion_detected
                          ? 'var(--status-error)'
                          : 'var(--status-success)',
                        backgroundColor: latest.intrusion_detected
                          ? 'var(--status-error-bg)'
                          : 'var(--status-success-bg)',
                      }}
                    >
                      {latest.verdict_label}
                    </span>
                  </div>

                  <dl className="mt-3 space-y-2 text-[12px]">
                    <div className="flex justify-between">
                      <dt className="text-[var(--text-secondary)]">Observed QBER</dt>
                      <dd className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
                        {latest.qber.toFixed(2)}%
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[var(--text-secondary)]">Reference threshold</dt>
                      <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                        11.0%
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[var(--text-secondary)]">Channel mode</dt>
                      <dd className="font-mono text-[var(--text-primary)]">
                        {latest.noise_enabled ? 'Noisy Aer' : 'Ideal'}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[var(--text-secondary)]">Transmitted / Final</dt>
                      <dd className="font-mono tabular-nums text-[var(--text-primary)]">
                        {latest.num_qubits} → {latest.final_key_length} bits
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[var(--text-secondary)]">Execution time</dt>
                      <dd className="font-mono tabular-nums text-[var(--text-secondary)]">
                        {latest.execution_time_ms.toFixed(0)} ms
                      </dd>
                    </div>
                  </dl>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Row: Recent QBER Trend + Scenario Summary */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Recent QBER trend
              </h3>
              <p className="mb-3 text-[12px] text-[var(--text-secondary)]">
                Observed QBER across the last {trendData.length} recorded simulations
              </p>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis dataKey="run" stroke="var(--chart-axis)" fontSize={11} />
                    <YAxis
                      stroke="var(--chart-axis)"
                      fontSize={11}
                      domain={[0, 35]}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        borderRadius: '6px',
                        fontSize: '12px',
                        color: 'var(--text-primary)',
                      }}
                      formatter={(value) => [`${Number(value ?? 0).toFixed(2)}%`, 'QBER']}
                    />
                    <ReferenceLine
                      y={11}
                      stroke="var(--status-warning)"
                      strokeDasharray="4 4"
                    />
                    <Line
                      type="monotone"
                      dataKey="qber"
                      stroke="var(--accent-primary)"
                      strokeWidth={2}
                      dot={{ r: 3, fill: 'var(--accent-primary)' }}
                      isAnimationActive={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Simulation scenario summary
              </h3>
              <p className="mb-3 text-[12px] text-[var(--text-secondary)]">
                Distribution of recorded runs by channel and eavesdropping configuration
              </p>
              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={scenarioCounts} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                    <XAxis dataKey="category" stroke="var(--chart-axis)" fontSize={11} />
                    <YAxis stroke="var(--chart-axis)" fontSize={11} allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-subtle)',
                        borderRadius: '6px',
                        fontSize: '12px',
                        color: 'var(--text-primary)',
                      }}
                      formatter={(value) => [`${Number(value ?? 0)} runs`, 'Count']}
                    />
                    <Bar
                      dataKey="count"
                      fill="var(--accent-secondary)"
                      radius={[3, 3, 0, 0]}
                      isAnimationActive={false}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
