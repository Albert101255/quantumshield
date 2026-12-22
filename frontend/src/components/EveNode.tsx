import React from 'react';
import { Eye, EyeOff } from 'lucide-react';
import type { SimulationResponse } from '../types/bb84';

interface EveNodeProps {
  simulation: SimulationResponse | null;
  configuredEveProb: number;
}

export const EveNode: React.FC<EveNodeProps> = ({ simulation, configuredEveProb }) => {
  const active = simulation
    ? simulation.eve_summary.enabled
    : configuredEveProb > 0;

  return (
    <div
      className="flex flex-col justify-between rounded-md border p-3.5"
      style={{
        borderColor: active ? 'var(--status-error)' : 'var(--border-subtle)',
        backgroundColor: active ? 'var(--status-error-bg)' : 'var(--bg-main)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {active ? (
            <Eye className="h-4 w-4 text-[var(--status-error)]" strokeWidth={1.75} />
          ) : (
            <EyeOff className="h-4 w-4 text-[var(--text-muted)]" strokeWidth={1.75} />
          )}
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">Eve</span>
        </div>
        <span
          className="text-[11px] font-medium"
          style={{ color: active ? 'var(--status-error)' : 'var(--status-success)' }}
        >
          {active ? 'Active' : 'Inactive'}
        </span>
      </div>

      {!active ? (
        <p className="mt-3 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-secondary)]">
          No active eavesdropper configured.
        </p>
      ) : (
        <dl className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
          <div className="flex justify-between">
            <dt className="text-[var(--text-secondary)]">Target prob</dt>
            <dd className="font-mono tabular-nums text-[var(--text-primary)]">
              {((simulation?.eve_probability ?? configuredEveProb) * 100).toFixed(0)}%
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-[var(--text-secondary)]">Intercepted</dt>
            <dd className="font-mono tabular-nums text-[var(--text-primary)]">
              {simulation
                ? `${simulation.eve_summary.intercepted_count} (${simulation.eve_summary.actual_interception_rate}%)`
                : 'Pending'}
            </dd>
          </div>
        </dl>
      )}
    </div>
  );
};
