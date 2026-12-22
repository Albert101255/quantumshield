import React from 'react';
import { Eye } from 'lucide-react';
import type { HistoryItem } from '../types/bb84';

interface SimulationHistoryTableProps {
  items: HistoryItem[];
  onInspect?: (simulationId: string) => void;
  compact?: boolean;
}

export const SimulationHistoryTable: React.FC<SimulationHistoryTableProps> = ({
  items,
  onInspect,
  compact = false,
}) => {
  return (
    <div className="overflow-x-auto rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <table className="w-full text-left text-[12px]">
        <thead>
          <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
            {!compact && <th className="px-4 py-2.5">Simulation ID</th>}
            <th className="px-4 py-2.5">Date &amp; Time</th>
            <th className="px-4 py-2.5 text-right">Qubits</th>
            <th className="px-4 py-2.5 text-right">Eve Prob</th>
            <th className="px-4 py-2.5 text-right">QBER</th>
            <th className="px-4 py-2.5 text-right">Sifted Key</th>
            <th className="px-4 py-2.5">Verdict</th>
            {onInspect && <th className="px-4 py-2.5 text-right">Actions</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-subtle)]">
          {items.map((item) => (
            <tr
              key={item.simulation_id}
              className="transition-colors hover:bg-[var(--bg-elevated)]/60"
            >
              {!compact && (
                <td className="px-4 py-2.5 font-mono text-[11px] text-[var(--text-secondary)]">
                  {item.simulation_id.slice(0, 8)}
                </td>
              )}
              <td className="px-4 py-2.5 font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                {new Date(item.created_at).toLocaleString()}
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[var(--text-primary)]">
                {item.num_qubits}
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[var(--text-primary)]">
                {Math.round(item.eve_probability * 100)}%
              </td>
              <td
                className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums"
                style={{
                  color: item.intrusion_detected
                    ? 'var(--status-error)'
                    : 'var(--status-success)',
                }}
              >
                {item.qber.toFixed(2)}%
              </td>
              <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[var(--text-primary)]">
                {item.sifted_key_length}
              </td>
              <td className="px-4 py-2.5">
                <span
                  className="inline-flex items-center rounded px-2 py-0.5 font-mono text-[11px] font-medium"
                  style={{
                    color: item.intrusion_detected
                      ? 'var(--status-error)'
                      : 'var(--status-success)',
                    backgroundColor: item.intrusion_detected
                      ? 'var(--status-error-bg)'
                      : 'var(--status-success-bg)',
                  }}
                >
                  {item.security_verdict}
                </span>
              </td>
              {onInspect && (
                <td className="px-4 py-2.5 text-right">
                  <button
                    type="button"
                    onClick={() => onInspect(item.simulation_id)}
                    className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                  >
                    <Eye className="h-3 w-3" />
                    Inspect
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
