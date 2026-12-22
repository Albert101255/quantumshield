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
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            QBER vs Eve Interception Probability
          </h3>
          <p className="text-xs text-slate-400">
            Monte Carlo sweep ({sweep.trial_count} trials per level, N={sweep.num_qubits} qubits) vs ideal theory (25% × p_eve)
          </p>
        </div>
        <span className="font-mono text-xs text-slate-400">
          {(sweep.execution_time_ms / 1000).toFixed(1)}s compute
        </span>
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={sweep.points} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="eve_percentage"
              stroke="#94a3b8"
              fontSize={11}
              tickFormatter={(v) => `${v}%`}
            />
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
              formatter={(value, name) => [`${Number(value ?? 0).toFixed(2)}%`, String(name ?? '')]}
              labelFormatter={(label) => `Eve Interception: ${label}%`}
            />
            <Legend wrapperStyle={{ fontSize: '12px' }} />
            <ReferenceLine
              y={sweep.qber_threshold}
              stroke="#f59e0b"
              strokeDasharray="4 4"
              label={{
                value: '11% Threshold',
                fill: '#f59e0b',
                fontSize: 11,
                position: 'insideTopRight',
              }}
            />
            <Line
              type="monotone"
              dataKey="mean_qber"
              name="Simulated Mean QBER"
              stroke="#22d3ee"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#22d3ee' }}
            />
            <Line
              type="monotone"
              dataKey="theoretical_ideal_qber"
              name="Ideal Theory (25% × p_eve)"
              stroke="#64748b"
              strokeDasharray="5 5"
              strokeWidth={1.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
