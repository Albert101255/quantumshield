import React from 'react';

interface QBERGaugeProps {
  qber: number;
  ciLower: number;
  ciUpper: number;
  threshold: number;
  sampleSize: number;
  numErrors: number;
  intrusionDetected: boolean;
}

export const QBERGauge: React.FC<QBERGaugeProps> = ({
  qber,
  ciLower,
  ciUpper,
  threshold,
  sampleSize,
  numErrors,
  intrusionDetected,
}) => {
  const maxScale = 40;
  const fillPercent = Math.min(100, (Math.max(0, qber) / maxScale) * 100);
  const thresholdPercent = (threshold / maxScale) * 100;

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
            Quantum Bit Error Rate (QBER)
          </h3>
          <p className="mt-0.5 font-mono text-[12px] tabular-nums text-[var(--text-secondary)]">
            {numErrors} errors / {sampleSize} sampled bits · 95% CI [{ciLower.toFixed(2)}% – {ciUpper.toFixed(2)}%]
          </p>
        </div>
        <span
          className="font-mono text-[26px] font-semibold leading-none tabular-nums"
          style={{
            color: intrusionDetected ? 'var(--status-error)' : 'var(--status-success)',
          }}
        >
          {qber.toFixed(2)}%
        </span>
      </div>

      {/* Restrained horizontal threshold bar */}
      <div className="relative mt-5 h-2.5 w-full overflow-hidden rounded-sm bg-[var(--bg-elevated)]">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${fillPercent}%`,
            backgroundColor: intrusionDetected
              ? 'var(--status-error)'
              : 'var(--status-success)',
          }}
        />
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-[var(--text-primary)]"
          style={{ left: `${thresholdPercent}%` }}
          title={`Reference threshold: ${threshold.toFixed(1)}%`}
        />
      </div>

      <div className="mt-2 flex justify-between font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
        <span>0%</span>
        <span className="font-medium text-[var(--text-secondary)]">
          {threshold.toFixed(1)}% Threshold
        </span>
        <span>25% (Full Eve)</span>
        <span>40%</span>
      </div>

      <p className="mt-3 border-t border-[var(--border-subtle)] pt-3 text-[12px] text-[var(--text-secondary)]">
        The 95% Wilson CI illustrates finite-sample uncertainty ({sampleSize} bits). In this educational model, the SAFE/ABORT verdict compares the observed point-estimate QBER against {threshold.toFixed(1)}% (conservative finite-key QKD compares the upper bound).
      </p>
    </div>
  );
};
