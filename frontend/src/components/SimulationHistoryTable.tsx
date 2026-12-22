import React from 'react';
import type { HistoryItem } from '../types/bb84';

interface SimulationHistoryTableProps {
  items: HistoryItem[];
}

export const SimulationHistoryTable: React.FC<SimulationHistoryTableProps> = ({
  items,
}) => {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0b1220]">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
            <th className="px-4 py-3">Timestamp</th>
            <th className="px-4 py-3">Qubits (N)</th>
            <th className="px-4 py-3">Eve Prob</th>
            <th className="px-4 py-3">Channel</th>
            <th className="px-4 py-3">QBER</th>
            <th className="px-4 py-3">Sifted</th>
            <th className="px-4 py-3">Final Key</th>
            <th className="px-4 py-3">Verdict</th>
            <th className="px-4 py-3 text-right">Time</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/70">
          {items.map((item) => (
            <tr key={item.simulation_id} className="hover:bg-slate-800/30">
              <td className="px-4 py-3 font-mono text-slate-400">
                {new Date(item.created_at).toLocaleString()}
              </td>
              <td className="px-4 py-3 font-mono text-slate-200">{item.num_qubits}</td>
              <td className="px-4 py-3 font-mono text-slate-200">
                {Math.round(item.eve_probability * 100)}%
              </td>
              <td className="px-4 py-3 text-slate-300">
                {item.noise_enabled ? 'Noisy Aer' : 'Ideal'}
              </td>
              <td
                className={`px-4 py-3 font-mono font-semibold ${
                  item.intrusion_detected ? 'text-red-400' : 'text-emerald-400'
                }`}
              >
                {item.qber.toFixed(2)}%
              </td>
              <td className="px-4 py-3 font-mono text-slate-300">
                {item.sifted_key_length}
              </td>
              <td className="px-4 py-3 font-mono text-cyan-300">
                {item.final_key_length}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    item.intrusion_detected
                      ? 'bg-red-500/15 text-red-300'
                      : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  {item.security_verdict}
                </span>
              </td>
              <td className="px-4 py-3 text-right font-mono text-slate-500">
                {item.execution_time_ms.toFixed(0)} ms
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
