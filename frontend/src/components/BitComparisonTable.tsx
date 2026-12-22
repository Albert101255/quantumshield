import React from 'react';
import type { QubitPreviewRow } from '../types/bb84';

interface BitComparisonTableProps {
  rows: QubitPreviewRow[];
}

export const BitComparisonTable: React.FC<BitComparisonTableProps> = ({ rows }) => {
  return (
    <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
          Qubit Transmission &amp; Sifting Log (First {rows.length} Qubits)
        </h3>
        <p className="text-[12px] text-[var(--text-secondary)]">
          Per-qubit encoding, Eve interception, Bob measurement, and sifting outcome.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-[12px]">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-main)] text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
              <th className="px-4 py-2.5">#</th>
              <th className="px-4 py-2.5">Alice Bit</th>
              <th className="px-4 py-2.5">Alice Basis</th>
              <th className="px-4 py-2.5">Eve</th>
              <th className="px-4 py-2.5">Bob Basis</th>
              <th className="px-4 py-2.5">Bob Bit</th>
              <th className="px-4 py-2.5">Sifted</th>
              <th className="px-4 py-2.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)] font-mono tabular-nums">
            {rows.map((row) => (
              <tr key={row.index} className="hover:bg-[var(--bg-elevated)]/60">
                <td className="px-4 py-2 text-[var(--text-muted)]">{row.index}</td>
                <td className="px-4 py-2 text-[var(--text-primary)]">{row.alice_bit}</td>
                <td className="px-4 py-2 text-[var(--accent-primary)]">{row.alice_basis}</td>
                <td className="px-4 py-2">
                  {row.eve_intercepted ? (
                    <span className="font-medium text-[var(--status-error)]">
                      {row.eve_basis}
                    </span>
                  ) : (
                    <span className="text-[var(--text-muted)]">—</span>
                  )}
                </td>
                <td className="px-4 py-2 text-[var(--accent-secondary)]">{row.bob_basis}</td>
                <td className="px-4 py-2 text-[var(--text-primary)]">{row.bob_bit}</td>
                <td className="px-4 py-2 font-sans">
                  {row.bases_match ? (
                    <span className="text-[var(--status-success)]">Keep</span>
                  ) : (
                    <span className="text-[var(--text-muted)]">Drop</span>
                  )}
                </td>
                <td className="px-4 py-2 font-sans">
                  {!row.bases_match ? (
                    <span className="text-[var(--text-muted)]">Basis mismatch</span>
                  ) : row.used_for_verification ? (
                    <span
                      style={{
                        color: row.bit_match
                          ? 'var(--accent-primary)'
                          : 'var(--status-error)',
                      }}
                    >
                      {row.bit_match ? 'Verified OK' : 'Sample error'}
                    </span>
                  ) : row.bit_match ? (
                    <span className="text-[var(--status-success)]">Key bit</span>
                  ) : (
                    <span className="text-[var(--status-warning)]">Undetected error</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
