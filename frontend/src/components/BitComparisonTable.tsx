import React from 'react';
import type { QubitPreviewRow } from '../types/bb84';

interface BitComparisonTableProps {
  rows: QubitPreviewRow[];
}

export const BitComparisonTable: React.FC<BitComparisonTableProps> = ({ rows }) => {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Qubit Transmission & Sifting Log (First {rows.length} Qubits)
          </h3>
          <p className="text-xs text-slate-400">
            Inspect Alice&apos;s encoding, Eve&apos;s interception, Bob&apos;s measurement, and basis sifting.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
              <th className="py-2 pr-3">#</th>
              <th className="py-2 px-3">Alice Bit</th>
              <th className="py-2 px-3">Alice Basis</th>
              <th className="py-2 px-3">Eve</th>
              <th className="py-2 px-3">Bob Basis</th>
              <th className="py-2 px-3">Bob Bit</th>
              <th className="py-2 px-3">Sifted</th>
              <th className="py-2 pl-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-mono">
            {rows.map((row) => (
              <tr key={row.index} className="hover:bg-slate-800/30">
                <td className="py-2 pr-3 text-slate-500">{row.index}</td>
                <td className="py-2 px-3 text-slate-200">{row.alice_bit}</td>
                <td className="py-2 px-3 text-cyan-300">{row.alice_basis}</td>
                <td className="py-2 px-3">
                  {row.eve_intercepted ? (
                    <span className="rounded bg-red-500/15 px-1.5 py-0.5 text-[10px] text-red-300">
                      {row.eve_basis}
                    </span>
                  ) : (
                    <span className="text-slate-600">—</span>
                  )}
                </td>
                <td className="py-2 px-3 text-blue-300">{row.bob_basis}</td>
                <td className="py-2 px-3 text-slate-200">{row.bob_bit}</td>
                <td className="py-2 px-3">
                  {row.bases_match ? (
                    <span className="text-emerald-400">Keep</span>
                  ) : (
                    <span className="text-slate-600">Drop</span>
                  )}
                </td>
                <td className="py-2 pl-3">
                  {!row.bases_match ? (
                    <span className="text-slate-600">Basis Mismatch</span>
                  ) : row.used_for_verification ? (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] ${
                        row.bit_match
                          ? 'bg-cyan-500/15 text-cyan-300'
                          : 'bg-red-500/20 text-red-300'
                      }`}
                    >
                      {row.bit_match ? 'Verified OK' : 'Sample Error'}
                    </span>
                  ) : row.bit_match ? (
                    <span className="text-emerald-400">Key Bit</span>
                  ) : (
                    <span className="text-amber-400">Undetected Err</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
