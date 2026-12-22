import React from 'react';
import { Cpu } from 'lucide-react';
import type { HealthResponse } from '../types/bb84';

interface HeaderProps {
  title: string;
  subtitle: string;
  health: HealthResponse | null;
}

export const Header: React.FC<HeaderProps> = ({ title, subtitle, health }) => {
  return (
    <header className="flex flex-col justify-between gap-3 border-b border-slate-800/80 bg-[#080e1a]/80 px-6 py-4 backdrop-blur sm:flex-row sm:items-center">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-slate-100">{title}</h1>
        <p className="text-xs text-slate-400">{subtitle}</p>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-full border border-slate-800 bg-[#0b1220] px-3 py-1.5 text-xs">
          <span
            className={`h-2 w-2 rounded-full ${
              health?.status === 'ok' ? 'bg-emerald-400' : 'bg-amber-400'
            }`}
          />
          <Cpu className="h-3.5 w-3.5 text-cyan-400" />
          <span className="text-slate-300">
            {health ? `Qiskit ${health.qiskit_version} · Aer ${health.qiskit_aer_version}` : 'Connecting...'}
          </span>
        </div>
      </div>
    </header>
  );
};
