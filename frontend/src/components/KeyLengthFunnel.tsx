import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ProtocolSummary } from '../types/bb84';

interface KeyLengthFunnelProps {
  summary: ProtocolSummary;
}

export const KeyLengthFunnel: React.FC<KeyLengthFunnelProps> = ({ summary }) => {
  const data = [
    { stage: 'Transmitted (N)', bits: summary.transmitted_qubits, color: '#3b82f6' },
    { stage: 'Sifted Key', bits: summary.basis_matched_sifted, color: '#22d3ee' },
    { stage: 'Sample Removed', bits: summary.verification_bits_removed, color: '#f59e0b' },
    { stage: 'Final Key', bits: summary.final_remaining_key_bits, color: '#10b981' },
  ];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-100">
          Key Length Funnel
        </h3>
        <p className="text-xs text-slate-400">
          Bit reduction from initial qubit transmission through sifting and public sample removal
        </p>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="stage" stroke="#94a3b8" fontSize={11} />
            <YAxis stroke="#94a3b8" fontSize={11} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#080e1a',
                borderColor: '#1e293b',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              formatter={(value) => [`${Number(value ?? 0)} bits`, 'Count']}
            />
            <Bar dataKey="bits" radius={[4, 4, 0, 0]}>
              {data.map((entry) => (
                <Cell key={entry.stage} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
