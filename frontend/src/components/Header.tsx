import React from 'react';
import { Menu, Moon, Sun } from 'lucide-react';
import type { Theme } from '../hooks/useTheme';
import type { HealthResponse } from '../types/bb84';

interface HeaderProps {
  pageTitle: string;
  health: HealthResponse | null;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenMobileMenu: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  pageTitle,
  health,
  theme,
  onToggleTheme,
  onOpenMobileMenu,
}) => {
  const connected = health?.status === 'ok';

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation"
          className="rounded-md border border-[var(--border-subtle)] p-1.5 text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2 text-[13px]">
          <span className="hidden text-[var(--text-muted)] sm:inline">QuantumShield</span>
          <span className="hidden text-[var(--text-muted)] sm:inline">/</span>
          <span className="font-medium text-[var(--text-primary)]">{pageTitle}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: connected
                ? 'var(--status-success)'
                : 'var(--status-warning)',
            }}
          />
          <span className="font-mono tabular-nums">
            {health
              ? `Qiskit ${health.qiskit_version} · Aer ${health.qiskit_aer_version}`
              : 'Connecting to backend'}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] p-1.5 text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" strokeWidth={1.75} />
          ) : (
            <Moon className="h-4 w-4" strokeWidth={1.75} />
          )}
        </button>
      </div>
    </header>
  );
};
