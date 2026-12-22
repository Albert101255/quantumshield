import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { NoiseComparisonResponse } from '../types/bb84';

interface NoiseComparisonChartProps {
  comparison: NoiseComparisonResponse;
}

export const NoiseComparisonChart: React.FC<NoiseComparisonChartProps> = ({
  comparison,
}) => {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-100">
          Channel & Attack Scenario Comparison
        </h3>
        <p className="text-xs text-slate-400">
          Comparing Ideal, Noisy AerSimulator, Full Eve Attack, and Eve + Noise (N={comparison.num_qubits})
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={comparison.scenarios}
            margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="scenario" stroke="#94a3b8" fontSize={11} />
            <YAxis
              stroke="#94a3b8"
              fontSize={11}
              domain={[0, 35]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#080e1a',
                borderColor: '#1e293b',
                borderRadius: '8px',
                fontSize: '12px',
              }}
              formatter={(value) => [`${Number(value ?? 0).toFixed(2)}%`, 'QBER']}
            />
            <ReferenceLine
              y={comparison.qber_threshold}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              label={{
                value: '11% Threshold',
                fill: '#f59e0b',
                fontSize: 11,
                position: 'insideTopRight',
              }}
            />
            <Bar dataKey="qber" name="Observed QBER" radius={[4, 4, 0, 0]}>
              {comparison.scenarios.map((entry) => (
                <Cell
                  key={entry.scenario}
                  fill={entry.intrusion_detected ? '#ef4444' : '#10b981'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
