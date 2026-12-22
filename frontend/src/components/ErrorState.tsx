import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Simulation Error',
  message,
  onRetry,
}) => {
  return (
    <div className="flex flex-col items-start justify-between gap-4 rounded-xl border border-red-500/30 bg-red-500/5 p-5 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
        <div>
          <h4 className="text-sm font-semibold text-red-300">{title}</h4>
          <p className="mt-1 text-sm text-red-200/80">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="shrink-0 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs font-medium text-red-200 transition hover:bg-red-500/20"
        >
          Retry
        </button>
      )}
    </div>
  );
};
