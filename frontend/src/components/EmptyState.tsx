import React from 'react';
import { Atom } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action }) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0b1220]/70 p-10 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-slate-700 bg-slate-800/70 text-cyan-400">
        <Atom className="h-5 w-5" />
      </div>
      <h3 className="text-base font-semibold text-slate-200">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};
