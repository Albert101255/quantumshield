import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import type { SimulationResponse } from '../types/bb84';

interface SecurityVerdictCardProps {
  simulation: SimulationResponse;
}

export const SecurityVerdictCard: React.FC<SecurityVerdictCardProps> = ({ simulation }) => {
  const isAbort = simulation.intrusion_detected;

  return (
    <div
      className="flex flex-col justify-between rounded-lg border p-5"
      style={{
        borderColor: isAbort ? 'var(--status-error)' : 'var(--status-success)',
        backgroundColor: isAbort ? 'var(--status-error-bg)' : 'var(--status-success-bg)',
      }}
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isAbort ? (
              <ShieldAlert className="h-4 w-4 text-[var(--status-error)]" strokeWidth={1.75} />
            ) : (
              <ShieldCheck className="h-4 w-4 text-[var(--status-success)]" strokeWidth={1.75} />
            )}
            <h3
              className="text-[14px] font-semibold"
              style={{
                color: isAbort ? 'var(--status-error)' : 'var(--status-success)',
              }}
            >
              {simulation.verdict_label}
            </h3>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
            {simulation.execution_time_ms.toFixed(1)} ms
          </span>
        </div>

        <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--text-primary)]">
          {simulation.verdict_reason}
        </p>
      </div>

      <p className="mt-3 border-t border-[var(--border-subtle)] pt-3 text-[11px] text-[var(--text-secondary)]">
        Reference note: 11.0% is a simplified educational threshold (QBER &ge; 11.0% triggers ABORT). Without error correction or privacy amplification, the remaining bits form a simulated demonstration key, not a production-secure key.
      </p>
    </div>
  );
};
