import React from 'react';
import { Inbox } from 'lucide-react';
import type { SimulationResponse } from '../types/bb84';

interface BobNodeProps {
  simulation: SimulationResponse | null;
}

export const BobNode: React.FC<BobNodeProps> = ({ simulation }) => {
  return (
    <div className="flex flex-col justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Inbox className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={1.75} />
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">Bob</span>
        </div>
        <span className="text-[11px] text-[var(--text-muted)]">Receiver</span>
      </div>

      <dl className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Bases (Z/X)</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation
              ? `${simulation.bob_bases_summary.z_basis} / ${simulation.bob_bases_summary.x_basis}`
              : '—'}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Measured</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation ? `${simulation.num_qubits} shots` : '—'}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Sifted match</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation
              ? `${simulation.sifted_key_length} (${simulation.protocol_summary.sifting_efficiency_percent}%)`
              : '—'}
          </dd>
        </div>
      </dl>
    </div>
  );
};
