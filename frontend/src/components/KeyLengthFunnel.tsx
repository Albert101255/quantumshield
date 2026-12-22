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
    { stage: 'Transmitted', bits: summary.transmitted_qubits, color: 'var(--accent-primary)' },
    { stage: 'Sifted', bits: summary.basis_matched_sifted, color: 'var(--accent-secondary)' },
    { stage: 'Sampled', bits: summary.verification_bits_removed, color: 'var(--chart-ref)' },
    { stage: 'Final Key', bits: summary.final_remaining_key_bits, color: 'var(--status-success)' },
  ];

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-3">
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
          Key Length Reduction Funnel
        </h3>
        <p className="text-[12px] text-[var(--text-secondary)]">
          Bit count from transmission through sifting and sample removal
        </p>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis dataKey="stage" stroke="var(--chart-axis)" fontSize={11} />
            <YAxis stroke="var(--chart-axis)" fontSize={11} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                borderRadius: '6px',
                fontSize: '12px',
                color: 'var(--text-primary)',
              }}
              formatter={(value) => [`${Number(value ?? 0)} bits`, 'Count']}
            />
            <Bar dataKey="bits" radius={[3, 3, 0, 0]} isAnimationActive={false}>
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
