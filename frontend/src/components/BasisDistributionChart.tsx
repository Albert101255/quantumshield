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
import type { BasisSummary } from '../types/bb84';

interface BasisDistributionChartProps {
  aliceBases: BasisSummary;
  bobBases: BasisSummary;
}

export const BasisDistributionChart: React.FC<BasisDistributionChartProps> = ({
  aliceBases,
  bobBases,
}) => {
  const data = [
    {
      participant: 'Alice',
      'Z-Basis (|0⟩/|1⟩)': aliceBases.z_basis,
      'X-Basis (|+⟩/|−⟩)': aliceBases.x_basis,
    },
    {
      participant: 'Bob',
      'Z-Basis (|0⟩/|1⟩)': bobBases.z_basis,
      'X-Basis (|+⟩/|−⟩)': bobBases.x_basis,
    },
  ];

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-3">
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
          Basis Distribution (Z vs X)
        </h3>
        <p className="text-[12px] text-[var(--text-secondary)]">
          Independent random basis selections by Alice and Bob
        </p>
      </div>

      <div className="h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis dataKey="participant" stroke="var(--chart-axis)" fontSize={11} />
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
              dataKey="Z-Basis (|0⟩/|1⟩)"
              fill="var(--accent-primary)"
              radius={[3, 3, 0, 0]}
              isAnimationActive={false}
            />
            <Bar
              dataKey="X-Basis (|+⟩/|−⟩)"
              fill="var(--accent-secondary)"
              radius={[3, 3, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
