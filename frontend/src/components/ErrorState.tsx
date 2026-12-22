import React from 'react';
import { AlertCircle } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Request failed',
  message,
  onRetry,
}) => {
  return (
    <div
      role="alert"
      className="flex flex-col justify-between gap-3 rounded-lg border border-[var(--status-error)]/30 bg-[var(--status-error-bg)] px-4 py-3.5 sm:flex-row sm:items-center"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--status-error)]" />
        <div>
          <p className="text-[13px] font-medium text-[var(--status-error)]">{title}</p>
          <p className="mt-0.5 text-[12px] text-[var(--text-primary)]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
        >
          Retry
        </button>
      )}
    </div>
  );
};
