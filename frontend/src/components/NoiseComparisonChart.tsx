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
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-4">
        <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
          Channel &amp; Attack Scenario Comparison
        </h3>
        <p className="text-[12px] text-[var(--text-secondary)]">
          Ideal, Noisy AerSimulator, Full Eve Attack, and Eve + Noise (N={comparison.num_qubits})
        </p>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={comparison.scenarios}
            margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis dataKey="scenario" stroke="var(--chart-axis)" fontSize={11} />
            <YAxis
              stroke="var(--chart-axis)"
              fontSize={11}
              domain={[0, 35]}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                borderRadius: '6px',
                fontSize: '12px',
                color: 'var(--text-primary)',
              }}
              formatter={(value) => [`${Number(value ?? 0).toFixed(2)}%`, 'QBER']}
            />
            <ReferenceLine
              y={comparison.qber_threshold}
              stroke="var(--status-warning)"
              strokeDasharray="4 4"
              label={{
                value: '11% Threshold',
                fill: 'var(--status-warning)',
                fontSize: 11,
                position: 'insideTopRight',
              }}
            />
            <Bar dataKey="qber" name="Observed QBER" radius={[3, 3, 0, 0]} isAnimationActive={false}>
              {comparison.scenarios.map((entry) => (
                <Cell
                  key={entry.scenario}
                  fill={entry.intrusion_detected ? 'var(--status-error)' : 'var(--status-success)'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
