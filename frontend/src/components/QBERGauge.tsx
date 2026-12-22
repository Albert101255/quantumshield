import React from 'react';

interface QBERGaugeProps {
  qber: number;
  threshold: number;
  intrusionDetected: boolean;
}

export const QBERGauge: React.FC<QBERGaugeProps> = ({
  qber,
  threshold,
  intrusionDetected,
}) => {
  const clamped = Math.min(50, Math.max(0, qber));
  const fillPercent = (clamped / 50) * 100;
  const thresholdPercent = (threshold / 50) * 100;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="flex items-baseline justify-between">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            Quantum Bit Error Rate (QBER)
          </h3>
          <p className="text-xs text-slate-400">
            Shor–Preskill reference threshold: {threshold.toFixed(1)}%
          </p>
        </div>
        <span
          className={`font-mono text-2xl font-bold ${
            intrusionDetected ? 'text-red-400' : 'text-emerald-400'
          }`}
        >
          {qber.toFixed(2)}%
        </span>
      </div>

      <div className="relative mt-5 h-3.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            intrusionDetected ? 'bg-red-500' : 'bg-emerald-500'
          }`}
          style={{ width: `${fillPercent}%` }}
        />
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-amber-400"
          style={{ left: `${thresholdPercent}%` }}
          title={`Threshold: ${threshold}%`}
        />
      </div>

      <div className="mt-2 flex justify-between font-mono text-[10px] text-slate-500">
        <span>0%</span>
        <span className="text-amber-400">11% Limit</span>
        <span>25% (Full Eve)</span>
        <span>50%</span>
      </div>
    </div>
  );
};
