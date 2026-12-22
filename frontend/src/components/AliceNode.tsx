import React from 'react';
import { Send } from 'lucide-react';
import type { SimulationResponse } from '../types/bb84';

interface AliceNodeProps {
  simulation: SimulationResponse | null;
}

export const AliceNode: React.FC<AliceNodeProps> = ({ simulation }) => {
  return (
    <div className="flex flex-col justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Send className="h-4 w-4 text-[var(--accent-primary)]" strokeWidth={1.75} />
          <span className="text-[13px] font-semibold text-[var(--text-primary)]">Alice</span>
        </div>
        <span className="text-[11px] text-[var(--text-muted)]">Encoder</span>
      </div>

      <dl className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-[11px]">
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Bits (0/1)</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation
              ? `${simulation.alice_bits_summary.zeros} / ${simulation.alice_bits_summary.ones}`
              : '—'}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Bases (Z/X)</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation
              ? `${simulation.alice_bases_summary.z_basis} / ${simulation.alice_bases_summary.x_basis}`
              : '—'}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-[var(--text-secondary)]">Circuits</dt>
          <dd className="font-mono tabular-nums text-[var(--text-primary)]">
            {simulation ? simulation.num_qubits : '—'}
          </dd>
        </div>
      </dl>
    </div>
  );
};
