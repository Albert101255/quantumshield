import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  title?: string;
  subtitle?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  title = 'Executing Quantum Circuit Simulation...',
  subtitle = 'Running Qiskit AerSimulator single-qubit circuits and auditing QBER.',
}) => {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#0b1220] p-10 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
      <h3 className="text-base font-semibold text-slate-100">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-slate-400">{subtitle}</p>
    </div>
  );
};
