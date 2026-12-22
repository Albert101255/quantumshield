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
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-3">
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
          Alice vs Bob Bit Comparison
        </h3>
        <p className="text-[12px] text-[var(--text-secondary)]">
          Matching vs mismatched bits in sifted key and verification sample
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
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <Bar
              dataKey="Matching"
              fill="var(--status-success)"
              radius={[3, 3, 0, 0]}
              isAnimationActive={false}
            />
            <Bar
              dataKey="Mismatched"
              fill="var(--status-error)"
              radius={[3, 3, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
