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
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="mb-3">
        <h3 className="text-sm font-semibold text-slate-100">
          Basis Distribution (Z vs X)
        </h3>
        <p className="text-xs text-slate-400">
          Independent random basis selections by Alice and Bob
        </p>
      </div>

      <div className="h-60 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="participant" stroke="#94a3b8" fontSize={11} />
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
            <Bar dataKey="Z-Basis (|0⟩/|1⟩)" fill="#22d3ee" radius={[4, 4, 0, 0]} />
            <Bar dataKey="X-Basis (|+⟩/|−⟩)" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
