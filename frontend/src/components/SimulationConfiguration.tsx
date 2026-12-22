import React from 'react';
import { Download, FileCode2, Play, RotateCcw } from 'lucide-react';
import type { SimulationConfig } from '../types/bb84';

interface SimulationConfigurationProps {
  config: SimulationConfig;
  onChange: (next: SimulationConfig) => void;
  onRun: () => void;
  onReset: () => void;
  onExport: () => void;
  onToggleTechDetails: () => void;
  isRunning: boolean;
  hasResult: boolean;
  showTechDetails: boolean;
}

export const SimulationConfiguration: React.FC<SimulationConfigurationProps> = ({
  config,
  onChange,
  onRun,
  onReset,
  onExport,
  onToggleTechDetails,
  isRunning,
  hasResult,
  showTechDetails,
}) => {
  const eveEnabled = config.eve_probability > 0;

  return (
    <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div>
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
            Experiment Parameters
          </h2>
          <p className="text-[12px] text-[var(--text-secondary)]">
            Configure quantum transmission, eavesdropping, channel noise, and QBER verification.
          </p>
        </div>
        <span className="font-mono text-[11px] text-[var(--text-secondary)]">
          Mode: {config.noise_enabled ? 'Noisy AerSimulator' : 'Ideal Simulator'}
        </span>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] md:grid-cols-2 md:divide-x md:divide-y-0">
        {/* Group 1: Transmission */}
        <div className="space-y-4 p-5">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            1. Transmission
          </h3>

          <div>
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="num-qubits" className="font-medium text-[var(--text-primary)]">
                Number of qubits (N)
              </label>
              <span className="font-mono font-semibold tabular-nums text-[var(--accent-primary)]">
                {config.num_qubits}
              </span>
            </div>
            <input
              id="num-qubits"
              type="range"
              min={64}
              max={4096}
              step={64}
              disabled={isRunning}
              value={config.num_qubits}
              onChange={(e) =>
                onChange({ ...config, num_qubits: Number(e.target.value) })
              }
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded bg-[var(--bg-elevated)] accent-[var(--accent-primary)] disabled:opacity-50"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] text-[var(--text-muted)]">
              <span>64</span>
              <span>512 default</span>
              <span>4096</span>
            </div>
          </div>

          <div>
            <label
              htmlFor="random-seed"
              className="block text-[13px] font-medium text-[var(--text-primary)]"
            >
              Random seed (optional)
            </label>
            <input
              id="random-seed"
              type="number"
              min={0}
              disabled={isRunning}
              placeholder="Leave blank for non-deterministic run"
              value={config.random_seed ?? ''}
              onChange={(e) => {
                const val = e.target.value.trim();
                onChange({
                  ...config,
                  random_seed: val === '' ? null : Math.max(0, parseInt(val, 10) || 0),
                });
              }}
              className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-1.5 font-mono text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-50"
            />
          </div>
        </div>

        {/* Group 2: Eavesdropping */}
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              2. Eavesdropping (Eve)
            </h3>
            <label className="flex cursor-pointer items-center gap-2 text-[12px] font-medium text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={eveEnabled}
                disabled={isRunning}
                onChange={(e) =>
                  onChange({
                    ...config,
                    eve_probability: e.target.checked ? 0.5 : 0.0,
                  })
                }
                className="h-3.5 w-3.5 rounded border-[var(--border-strong)] accent-[var(--accent-primary)]"
              />
              Enable Eve
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="eve-prob" className="font-medium text-[var(--text-primary)]">
                Intercept-resend probability
              </label>
              <span
                className="font-mono font-semibold tabular-nums"
                style={{
                  color: eveEnabled ? 'var(--status-error)' : 'var(--status-success)',
                }}
              >
                {Math.round(config.eve_probability * 100)}%
              </span>
            </div>
            <input
              id="eve-prob"
              type="range"
              min={0}
              max={100}
              step={5}
              disabled={isRunning}
              value={Math.round(config.eve_probability * 100)}
              onChange={(e) =>
                onChange({
                  ...config,
                  eve_probability: Number(e.target.value) / 100,
                })
              }
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded bg-[var(--bg-elevated)] accent-[var(--accent-primary)] disabled:opacity-50"
            />
            <div className="mt-1 flex justify-between font-mono text-[11px] text-[var(--text-muted)]">
              <span>0% (No Eve)</span>
              <span>50%</span>
              <span>100%</span>
            </div>
          </div>

          <p className="text-[12px] text-[var(--text-secondary)]">
            Eve measures intercepted qubits in a random Z/X basis and forwards replacement qubits, introducing ~25% QBER per intercepted bit.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] md:grid-cols-2 md:divide-x md:divide-y-0">
        {/* Group 3: Channel Noise */}
        <div className="space-y-4 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              3. Channel Noise (AerSimulator)
            </h3>
            <label className="flex cursor-pointer items-center gap-2 text-[12px] font-medium text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={config.noise_enabled}
                disabled={isRunning}
                onChange={(e) =>
                  onChange({ ...config, noise_enabled: e.target.checked })
                }
                className="h-3.5 w-3.5 rounded border-[var(--border-strong)] accent-[var(--accent-primary)]"
              />
              Enable noise
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="depol-err"
                className="block text-[12px] font-medium text-[var(--text-primary)]"
              >
                Depolarizing error (%)
              </label>
              <input
                id="depol-err"
                type="number"
                min={0}
                max={25}
                step={0.5}
                disabled={!config.noise_enabled || isRunning}
                value={Number((config.depolarizing_error * 100).toFixed(1))}
                onChange={(e) =>
                  onChange({
                    ...config,
                    depolarizing_error: Math.max(
                      0,
                      Math.min(0.5, Number(e.target.value) / 100)
                    ),
                  })
                }
                className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2.5 py-1.5 font-mono text-[12px] tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-45"
              />
            </div>

            <div>
              <label
                htmlFor="readout-err"
                className="block text-[12px] font-medium text-[var(--text-primary)]"
              >
                Readout error (%)
              </label>
              <input
                id="readout-err"
                type="number"
                min={0}
                max={25}
                step={0.5}
                disabled={!config.noise_enabled || isRunning}
                value={Number((config.readout_error * 100).toFixed(1))}
                onChange={(e) =>
                  onChange({
                    ...config,
                    readout_error: Math.max(
                      0,
                      Math.min(0.5, Number(e.target.value) / 100)
                    ),
                  })
                }
                className="mt-1.5 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-2.5 py-1.5 font-mono text-[12px] tabular-nums text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none disabled:opacity-45"
              />
            </div>
          </div>
        </div>

        {/* Group 4: Security Verification */}
        <div className="space-y-4 p-5">
          <h3 className="text-[12px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            4. Security Verification
          </h3>

          <div>
            <div className="flex items-center justify-between text-[13px]">
              <label htmlFor="sample-frac" className="font-medium text-[var(--text-primary)]">
                Verification sample percentage
              </label>
              <span className="font-mono font-semibold tabular-nums text-[var(--accent-primary)]">
                {Math.round(config.sample_fraction * 100)}%
              </span>
            </div>
            <input
              id="sample-frac"
              type="range"
              min={10}
              max={50}
              step={5}
              disabled={isRunning}
              value={Math.round(config.sample_fraction * 100)}
              onChange={(e) =>
                onChange({
                  ...config,
                  sample_fraction: Number(e.target.value) / 100,
                })
              }
              className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded bg-[var(--bg-elevated)] accent-[var(--accent-primary)] disabled:opacity-50"
            />
          </div>

          <div className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] px-3 py-2 text-[12px]">
            <span className="text-[var(--text-secondary)]">
              Reference QBER threshold (Shor–Preskill)
            </span>
            <span className="font-mono font-semibold tabular-nums text-[var(--text-primary)]">
              11.0% (read-only)
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--bg-main)] px-5 py-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--accent-primary)] px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {isRunning ? 'Running simulation...' : 'Run simulation'}
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onExport}
            disabled={!hasResult}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={onToggleTechDetails}
            disabled={!hasResult}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-40"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            {showTechDetails ? 'Hide details' : 'Technical details'}
          </button>
        </div>
      </div>
    </section>
  );
};
