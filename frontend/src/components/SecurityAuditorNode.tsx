import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import type { SimulationResponse } from '../types/bb84';

interface SecurityAuditorNodeProps {
  simulation: SimulationResponse | null;
}

export const SecurityAuditorNode: React.FC<SecurityAuditorNodeProps> = ({ simulation }) => {
  const isSafe = simulation?.security_verdict === 'SAFE';
  const isAbort = simulation?.security_verdict === 'ABORT';

  return (
    <div
      className={`flex flex-col rounded-xl border p-4 ${
        isAbort
          ? 'border-red-500/40 bg-red-500/5'
          : isSafe
          ? 'border-emerald-500/40 bg-emerald-500/5'
          : 'border-slate-800 bg-[#0b1220]'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
              isAbort
                ? 'bg-red-500/20 text-red-400'
                : isSafe
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {isAbort ? (
              <ShieldAlert className="h-4 w-4" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100">Security Auditor</h4>
            <p className="text-[11px] text-slate-400">Sifting & QBER</p>
          </div>
        </div>
        <span
          className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
            isAbort
              ? 'bg-red-500/20 text-red-300'
              : isSafe
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-slate-800 text-slate-400'
          }`}
        >
          {simulation ? simulation.security_verdict : 'Waiting'}
        </span>
      </div>

      <div className="mt-3 space-y-1.5 border-t border-slate-800/80 pt-3 text-xs">
        <div className="flex justify-between text-slate-400">
          <span>Sample Verified:</span>
          <span className="font-mono text-slate-200">
            {simulation
              ? `${simulation.verification_sample_size} bits (${simulation.verification_errors} err)`
              : '—'}
          </span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>QBER / Limit:</span>
          <span
            className={`font-mono font-semibold ${
              isAbort ? 'text-red-400' : isSafe ? 'text-emerald-400' : 'text-slate-200'
            }`}
          >
            {simulation
              ? `${simulation.qber.toFixed(2)}% / ${simulation.qber_threshold}%`
              : '—'}
          </span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>Final Key:</span>
          <span className="font-mono text-slate-200">
            {simulation ? `${simulation.final_key_length} bits` : '—'}
          </span>
        </div>
      </div>
    </div>
  );
};
