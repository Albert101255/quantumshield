import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import type { SimulationResponse } from '../types/bb84';

interface SecurityAuditorNodeProps {
  simulation: SimulationResponse | null;
}

export const SecurityAuditorNode: React.FC<SecurityAuditorNodeProps> = ({ simulation }) => {
  const isAbort = simulation?.security_verdict === 'ABORT';
  const isSafe = simulation?.security_verdict === 'SAFE';

  return (
    <div
      className="flex flex-col justify-between rounded-md border p-3.5"
      style={{
        borderColor: isAbort
          ? 'var(--status-error)'
          : isSafe
          ? 'var(--status-success)'
          : 'var(--border-subtle)',
        backgroundColor: isAbort
          ? 'var(--status-error-bg)'
          : isSafe
          ? 'var(--status-success-bg)'
          : 'var(--bg-main)',
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isAbort ? (
            <ShieldAlert className="h-4 w-4 text-[var(--status-error)]" strokeWidth={1.75} />
          ) : (
            <ShieldCheck
              className="h-4 w-4"
              style={{ color: isSafe ? 'var(--status-success)' : 'var(--text-muted)' }}
              strokeWidth={1.75}
            />
          )}
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">
            Auditor
          </span>
        </div>
        <span
          className="font-mono text-[11px] font-semibold"
          style={{
            color: isAbort
              ? 'var(--status-error)'
              : isSafe
              ? 'var(--status-success)'
              : 'var(--text-muted)',
          }}
        >
          {simulation ? simulation.security_verdict : 'Idle'}
        </span>
      </div>

      <dl className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Sample</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation
              ? `${simulation.verification_sample_size} (${simulation.verification_errors} err)`
              : '—'}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">QBER</dt>
          <dd className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
            {simulation ? `${simulation.qber.toFixed(2)}%` : '—'}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Final key</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation ? `${simulation.final_key_length} bits` : '—'}
          </dd>
        </div>
      </dl>
    </div>
  );
};
