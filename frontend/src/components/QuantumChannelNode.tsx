import React from 'react';
import { Radio } from 'lucide-react';
import type { SimulationResponse } from '../types/bb84';

interface QuantumChannelNodeProps {
  simulation: SimulationResponse | null;
  isRunning: boolean;
}

export const QuantumChannelNode: React.FC<QuantumChannelNodeProps> = ({
  simulation,
  isRunning,
}) => {
  const noisy = simulation?.noise_enabled ?? false;

  return (
    <div className="flex flex-col rounded-xl border border-blue-500/30 bg-[#0b1220] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/15 text-blue-400">
            <Radio className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-100">Quantum Channel</h4>
            <p className="text-[11px] text-slate-400">Single-Photon Link</p>
          </div>
        </div>
        <span
          className={`rounded px-2 py-0.5 text-[10px] font-medium ${
            noisy
              ? 'bg-amber-500/15 text-amber-300'
              : 'bg-blue-500/10 text-blue-300'
          }`}
        >
          {noisy ? 'Noisy Aer' : 'Ideal'}
        </span>
      </div>

      <div className="mt-3 space-y-1.5 border-t border-slate-800/80 pt-3 text-xs">
        <div className="flex justify-between text-slate-400">
          <span>Transmission:</span>
          <span className="font-mono text-slate-200">
            {isRunning
              ? 'In Flight...'
              : simulation
              ? `${simulation.num_qubits} / ${simulation.num_qubits}`
              : 'Idle'}
          </span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>Depolarizing:</span>
          <span className="font-mono text-slate-200">
            {simulation && simulation.noise_enabled
              ? `${(simulation.depolarizing_error * 100).toFixed(1)}%`
              : '0.0%'}
          </span>
        </div>
        <div className="flex justify-between text-slate-400">
          <span>Readout Err:</span>
          <span className="font-mono text-slate-200">
            {simulation && simulation.noise_enabled
              ? `${(simulation.readout_error * 100).toFixed(1)}%`
              : '0.0%'}
          </span>
        </div>
      </div>
    </div>
  );
};
