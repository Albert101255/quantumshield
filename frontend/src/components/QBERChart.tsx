import React from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SweepResponse } from '../types/bb84';

interface QBERChartProps {
  sweep: SweepResponse;
}

export const QBERChart: React.FC<QBERChartProps> = ({ sweep }) => {
  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            QBER vs Eve Interception Probability
          </h3>
          <p className="text-[12px] text-[var(--text-secondary)]">
            {sweep.trial_count} trials per level (N={sweep.num_qubits}) compared to ideal 25% × p_eve theory
          </p>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          {(sweep.execution_time_ms / 1000).toFixed(1)}s
        </span>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sweep.points} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
            <XAxis
              dataKey="eve_percentage"
              stroke="var(--chart-axis)"
              fontSize={11}
              tickFormatter={(v) => `${v}%`}
            />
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
              formatter={(value, name) => [`${Number(value ?? 0).toFixed(2)}%`, String(name ?? '')]}
              labelFormatter={(label) => `Eve Interception: ${label}%`}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <ReferenceLine
              y={sweep.qber_threshold}
              stroke="var(--status-warning)"
              strokeDasharray="4 4"
              label={{
                value: '11% Threshold',
                fill: 'var(--status-warning)',
                fontSize: 11,
                position: 'insideTopRight',
              }}
            />
            <Line
              type="monotone"
              dataKey="mean_qber"
              name="Simulated Mean QBER"
              stroke="var(--accent-primary)"
              strokeWidth={2}
              dot={{ r: 3.5, fill: 'var(--accent-primary)' }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="theoretical_ideal_qber"
              name="Ideal Theory (25% × p_eve)"
              stroke="var(--chart-ref)"
              strokeDasharray="5 5"
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
