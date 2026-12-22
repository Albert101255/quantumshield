import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  History,
  LayoutDashboard,
  ShieldCheck,
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/workspace', label: 'BB84 Workspace', icon: Activity },
  { to: '/analytics', label: 'Sweep & Analytics', icon: BarChart3 },
  { to: '/history', label: 'Simulation History', icon: History },
];

export const Sidebar: React.FC = () => {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-slate-800/80 bg-[#080e1a] lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex items-center gap-3 border-b border-slate-800/80 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10 text-cyan-400">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <span className="block text-sm font-bold tracking-wide text-slate-100">
            QuantumShield
          </span>
          <span className="block text-[11px] font-medium text-cyan-400/90">
            BB84 QKD Simulator
          </span>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'border border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
                  : 'border border-transparent text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto hidden border-t border-slate-800/80 p-4 lg:block">
        <div className="rounded-lg border border-slate-800 bg-[#0b1220] p-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Educational Notice
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Simulates BB84 quantum key distribution using Qiskit Aer. Not for production cryptography.
          </p>
        </div>
      </div>
    </aside>
  );
};
