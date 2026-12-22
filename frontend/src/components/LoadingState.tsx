import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  title?: string;
  subtitle?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  title = 'Running quantum simulation',
  subtitle = 'Executing single-qubit circuits on Qiskit AerSimulator and auditing QBER.',
}) => {
  return (
    <div className="flex items-center gap-3.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-6">
      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[var(--accent-primary)]" />
      <div>
        <p className="text-[13px] font-medium text-[var(--text-primary)]">{title}</p>
        <p className="mt-0.5 text-[12px] text-[var(--text-secondary)]">{subtitle}</p>
      </div>
    </div>
  );
};
