import React from 'react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => {
  return (
    <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 sm:flex-row sm:items-center">
      <div>
        <h3 className="text-[14px] font-medium text-[var(--text-primary)]">{title}</h3>
        <p className="mt-1 max-w-xl text-[13px] text-[var(--text-secondary)]">
          {description}
        </p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};
