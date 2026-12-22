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
      className={`rounded-xl border p-5 ${
        isAbort
          ? 'border-red-500/40 bg-red-500/5'
          : 'border-emerald-500/40 bg-emerald-500/5'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
            isAbort
              ? 'bg-red-500/20 text-red-400'
              : 'bg-emerald-500/20 text-emerald-400'
          }`}
        >
          {isAbort ? (
            <ShieldAlert className="h-5 w-5" />
          ) : (
            <ShieldCheck className="h-5 w-5" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3
              className={`text-sm font-bold tracking-wide ${
                isAbort ? 'text-red-300' : 'text-emerald-300'
              }`}
            >
              {simulation.verdict_label}
            </h3>
            <span className="font-mono text-xs text-slate-400">
              {simulation.execution_time_ms.toFixed(1)} ms
            </span>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {simulation.verdict_reason}
          </p>
          <p className="mt-2 text-[11px] text-slate-500">
            Note: 11% is a simplified educational reference threshold from the handbook (QBER &ge; 11% triggers ABORT) and alone does not prove practical QKD security.
          </p>
        </div>
      </div>
    </div>
  );
};
