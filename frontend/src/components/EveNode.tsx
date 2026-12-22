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
      className={`flex flex-col rounded-xl border p-4 ${
        active
          ? 'border-red-500/40 bg-red-500/5'
          : 'border-slate-800 bg-[#0b1220]'
      }`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
              active
                ? 'bg-red-500/20 text-red-400'
                : 'bg-slate-800 text-slate-400'
            }`}
          >
            {active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100">Eve</h4>
            <p className="text-[11px] text-slate-400">Intercept-Resend</p>
          </div>
        </div>
        <span
          className={`rounded px-2 py-0.5 text-[10px] font-medium ${
            active
              ? 'bg-red-500/20 text-red-300'
              : 'bg-emerald-500/10 text-emerald-300'
          }`}
        >
          {active ? 'Active' : 'Inactive'}
        </span>
      </div>

      {!active ? (
        <div className="mt-3 border-t border-slate-800/80 pt-3 text-xs text-slate-400">
          <p className="font-medium text-emerald-400/90">No active eavesdropper</p>
          <p className="mt-1 text-[11px] text-slate-500">
            Qubits pass directly from Alice to Bob without measurement disturbance.
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-1.5 border-t border-red-500/20 pt-3 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Target Prob:</span>
            <span className="font-mono text-red-300">
              {((simulation?.eve_probability ?? configuredEveProb) * 100).toFixed(0)}%
            </span>
          </div>
          <div className="flex justify-between text-slate-300">
            <span>Intercepted:</span>
            <span className="font-mono text-red-300">
              {simulation
                ? `${simulation.eve_summary.intercepted_count} (${simulation.eve_summary.actual_interception_rate}%)`
                : 'Pending'}
            </span>
          </div>
          <p className="pt-0.5 text-[11px] text-red-300/80">
            Warning: Random basis collapse introduces detectable QBER.
          </p>
        </div>
      )}
    </div>
  );
};
