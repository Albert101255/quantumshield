import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BitComparisonSummary } from '../types/bb84';

interface BitComparisonChartProps {
  summary: BitComparisonSummary;
}

export const BitComparisonChart: React.FC<BitComparisonChartProps> = ({ summary }) => {
  const data = [
    {
      stage: 'Sifted Key',
      Matching: summary.sifted_matching,
      Mismatched: summary.sifted_mismatched,
    },
    {
      stage: 'Verification Sample',
      Matching: summary.sample_matching,
      Mismatched: summary.sample_mismatched,
    },
  ];

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-100">
          Alice vs Bob Bit Comparison
        </h3>
        <p className="text-xs text-slate-400">
          Matching vs mismatched bits in basis-matched sifted key and verification sample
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
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar dataKey="Matching" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Mismatched" fill="#ef4444" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
