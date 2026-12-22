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
    <div className="flex flex-col justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4 text-[var(--accent-secondary)]" strokeWidth={1.75} />
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">
            Channel
          </span>
        </div>
        <span
          className="text-[11px] font-medium"
          style={{ color: noisy ? 'var(--status-warning)' : 'var(--text-muted)' }}
        >
          {noisy ? 'Noisy Aer' : 'Ideal'}
        </span>
      </div>

      <dl className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">State</dt>
          <dd className="font-mono text-[var(--text-primary)]">
            {isRunning ? 'Running' : simulation ? 'Complete' : 'Idle'}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Depolarizing</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation && simulation.noise_enabled
              ? `${(simulation.depolarizing_error * 100).toFixed(1)}%`
              : '0.0%'}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Readout err</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation && simulation.noise_enabled
              ? `${(simulation.readout_error * 100).toFixed(1)}%`
              : '0.0%'}
          </dd>
        </div>
      </dl>
    </div>
  );
};
