import React from 'react';
import { Inbox } from 'lucide-react';
import type { SimulationResponse } from '../types/bb84';

interface BobNodeProps {
  simulation: SimulationResponse | null;
}

export const BobNode: React.FC<BobNodeProps> = ({ simulation }) => {
  return (
    <div className="flex flex-col rounded-xl border border-cyan-500/30 bg-[#0b1220] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
            <Inbox className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100">Bob</h4>
            <p className="text-[11px] text-slate-400">Quantum Receiver</p>
          </div>
        </div>
        <span className="rounded bg-cyan-500/10 px-2 py-0.5 text-[10px] font-medium text-cyan-300">
          Detector
        </span>
      </div>

      <div className="mt-3 space-y-1.5 border-t border-slate-800/80 pt-3 text-xs">
        <div className="flex justify-between text-slate-400">
          <span>Random Bases:</span>
          <span className="font-mono text-slate-200">
            {simulation
              ? `Z:${simulation.bob_bases_summary.z_basis} / X:${simulation.bob_bases_summary.x_basis}`
              : '—'}
          </span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>Measured:</span>
          <span className="font-mono text-slate-200">
            {simulation ? `${simulation.num_qubits} shots (1/qubit)` : '—'}
          </span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>Basis Matches:</span>
          <span className="font-mono text-cyan-300">
            {simulation
              ? `${simulation.sifted_key_length} (${simulation.protocol_summary.sifting_efficiency_percent}%)`
              : '—'}
          </span>
        </div>
      </div>
    </div>
  );
};
