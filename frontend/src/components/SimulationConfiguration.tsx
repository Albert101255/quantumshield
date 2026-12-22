import React from 'react';
import { Download, FileCode2, Play, RotateCcw, Sliders } from 'lucide-react';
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
  return (
    <section className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
      <div className="mb-4 flex items-center justify-between border-b border-slate-800/80 pb-3">
        <div className="flex items-center gap-2">
          <Sliders className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            Simulation Configuration
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-400">
          {config.noise_enabled ? 'Noisy AerSimulator' : 'Ideal Simulator'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {/* Number of Qubits */}
        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="num-qubits" className="font-medium text-slate-300">
              Transmitted Qubits (N)
            </label>
            <span className="font-mono text-cyan-300">{config.num_qubits}</span>
          </div>
          <input
            id="num-qubits"
            type="range"
            min={64}
            max={4096}
            step={64}
            value={config.num_qubits}
            onChange={(e) =>
              onChange({ ...config, num_qubits: Number(e.target.value) })
            }
            className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-400"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-500">
            <span>64</span>
            <span>512 (default)</span>
            <span>4096</span>
          </div>
        </div>

        {/* Eve Interception Probability */}
        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="eve-prob" className="font-medium text-slate-300">
              Eve Interception Probability
            </label>
            <span
              className={`font-mono font-semibold ${
                config.eve_probability > 0 ? 'text-red-400' : 'text-emerald-400'
              }`}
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
            value={Math.round(config.eve_probability * 100)}
            onChange={(e) =>
              onChange({
                ...config,
                eve_probability: Number(e.target.value) / 100,
              })
            }
            className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-red-400"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-500">
            <span>0% (No Eve)</span>
            <span>50%</span>
            <span>100% (Full)</span>
          </div>
        </div>

        {/* Verification Sample Percentage */}
        <div>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="sample-frac" className="font-medium text-slate-300">
              Verification Sample Fraction
            </label>
            <span className="font-mono text-cyan-300">
              {Math.round(config.sample_fraction * 100)}%
            </span>
          </div>
          <input
            id="sample-frac"
            type="range"
            min={10}
            max={50}
            step={5}
            value={Math.round(config.sample_fraction * 100)}
            onChange={(e) =>
              onChange({
                ...config,
                sample_fraction: Number(e.target.value) / 100,
              })
            }
            className="mt-2 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-slate-800 accent-cyan-400"
          />
          <div className="mt-1 flex justify-between text-[10px] text-slate-500">
            <span>10%</span>
            <span>25% (default)</span>
            <span>50%</span>
          </div>
        </div>

        {/* Simulation Mode & Channel Noise Toggle */}
        <div className="flex flex-col justify-between rounded-lg border border-slate-800 bg-[#080e1a] p-3">
          <div className="flex items-center justify-between">
            <div>
              <span className="block text-xs font-medium text-slate-200">
                Channel Noise (AerSimulator)
              </span>
              <span className="text-[11px] text-slate-500">
                {config.noise_enabled
                  ? 'Noisy AerSimulator active'
                  : 'Ideal noiseless simulator'}
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={config.noise_enabled}
              onClick={() =>
                onChange({ ...config, noise_enabled: !config.noise_enabled })
              }
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                config.noise_enabled ? 'bg-amber-500' : 'bg-slate-700'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  config.noise_enabled ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Depolarizing & Readout Noise */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="depol-err"
              className="block text-xs font-medium text-slate-300"
            >
              Depolarizing (%)
            </label>
            <input
              id="depol-err"
              type="number"
              min={0}
              max={25}
              step={0.5}
              disabled={!config.noise_enabled}
              value={Number((config.depolarizing_error * 100).toFixed(1))}
              onChange={(e) =>
                onChange({
                  ...config,
                  depolarizing_error: Math.max(0, Math.min(0.5, Number(e.target.value) / 100)),
                })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#080e1a] px-2.5 py-1.5 font-mono text-xs text-slate-100 disabled:opacity-40"
            />
          </div>
          <div>
            <label
              htmlFor="readout-err"
              className="block text-xs font-medium text-slate-300"
            >
              Readout Err (%)
            </label>
            <input
              id="readout-err"
              type="number"
              min={0}
              max={25}
              step={0.5}
              disabled={!config.noise_enabled}
              value={Number((config.readout_error * 100).toFixed(1))}
              onChange={(e) =>
                onChange({
                  ...config,
                  readout_error: Math.max(0, Math.min(0.5, Number(e.target.value) / 100)),
                })
              }
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#080e1a] px-2.5 py-1.5 font-mono text-xs text-slate-100 disabled:opacity-40"
            />
          </div>
        </div>

        {/* Optional Random Seed */}
        <div>
          <label
            htmlFor="random-seed"
            className="block text-xs font-medium text-slate-300"
          >
            Random Seed (Optional)
          </label>
          <input
            id="random-seed"
            type="number"
            min={0}
            placeholder="Random if blank"
            value={config.random_seed ?? ''}
            onChange={(e) => {
              const val = e.target.value.trim();
              onChange({
                ...config,
                random_seed: val === '' ? null : Math.max(0, parseInt(val, 10) || 0),
              });
            }}
            className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#080e1a] px-3 py-1.5 font-mono text-xs text-slate-100 placeholder:text-slate-600"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-slate-800/80 pt-4">
        <button
          type="button"
          onClick={onRun}
          disabled={isRunning}
          className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          {isRunning ? 'Running Simulation...' : 'Run Simulation'}
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={isRunning}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-50"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>

        <button
          type="button"
          onClick={onExport}
          disabled={!hasResult}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-slate-800 disabled:opacity-40"
        >
          <Download className="h-3.5 w-3.5" />
          Export Results
        </button>

        <button
          type="button"
          onClick={onToggleTechDetails}
          disabled={!hasResult}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition disabled:opacity-40 ${
            showTechDetails
              ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
              : 'border-slate-700 bg-slate-800/60 text-slate-200 hover:bg-slate-800'
          }`}
        >
          <FileCode2 className="h-3.5 w-3.5" />
          {showTechDetails ? 'Hide Technical Details' : 'View Technical Details'}
        </button>
      </div>
    </section>
  );
};
