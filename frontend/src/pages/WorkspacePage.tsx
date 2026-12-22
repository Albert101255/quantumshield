import React, { useState } from 'react';
import { BasisDistributionChart } from '../components/BasisDistributionChart';
import { BitComparisonChart } from '../components/BitComparisonChart';
import { BitComparisonTable } from '../components/BitComparisonTable';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { KeyLengthFunnel } from '../components/KeyLengthFunnel';
import { LoadingState } from '../components/LoadingState';
import { OTPEncryptionPanel } from '../components/OTPEncryptionPanel';
import { ProtocolFlowVisualization } from '../components/ProtocolFlowVisualization';
import { QBERGauge } from '../components/QBERGauge';
import { SecurityVerdictCard } from '../components/SecurityVerdictCard';
import { SimulationConfiguration } from '../components/SimulationConfiguration';
import { bb84Api } from '../services/api';
import type { SimulationConfig, SimulationResponse } from '../types/bb84';

const DEFAULT_CONFIG: SimulationConfig = {
  num_qubits: 512,
  eve_probability: 0.0,
  noise_enabled: false,
  depolarizing_error: 0.02,
  readout_error: 0.01,
  sample_fraction: 0.25,
  random_seed: null,
};

interface WorkspacePageProps {
  onSimulationComplete: () => void;
}

export const WorkspacePage: React.FC<WorkspacePageProps> = ({
  onSimulationComplete,
}) => {
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_CONFIG);
  const [result, setResult] = useState<SimulationResponse | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showTechDetails, setShowTechDetails] = useState(false);

  const handleRun = async () => {
    setError(null);
    setIsRunning(true);
    try {
      const sim = await bb84Api.simulate(config);
      setResult(sim);
      onSimulationComplete();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Simulation failed');
    } finally {
      setIsRunning(false);
    }
  };

  const handleReset = () => {
    setConfig(DEFAULT_CONFIG);
    setResult(null);
    setError(null);
    setShowTechDetails(false);
  };

  const handleExport = () => {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantumshield-bb84-${result.simulation_id.slice(0, 8)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <SimulationConfiguration
        config={config}
        onChange={setConfig}
        onRun={handleRun}
        onReset={handleReset}
        onExport={handleExport}
        onToggleTechDetails={() => setShowTechDetails((prev) => !prev)}
        isRunning={isRunning}
        hasResult={result !== null}
        showTechDetails={showTechDetails}
      />

      <ProtocolFlowVisualization
        simulation={result}
        configuredEveProb={config.eve_probability}
        isRunning={isRunning}
      />

      {error && <ErrorState message={error} onRetry={handleRun} />}

      {isRunning && <LoadingState />}

      {!isRunning && !result && !error && (
        <EmptyState
          title="Ready to Simulate BB84"
          description="Configure qubit count, Eve's interception probability, and optional AerSimulator noise above, then click Run Simulation."
        />
      )}

      {!isRunning && result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <QBERGauge
              qber={result.qber}
              threshold={result.qber_threshold}
              intrusionDetected={result.intrusion_detected}
            />
            <SecurityVerdictCard simulation={result} />
          </div>

          {showTechDetails && (
            <section className="rounded-xl border border-cyan-500/30 bg-[#080e1a] p-5">
              <h3 className="text-sm font-semibold text-cyan-300">
                Technical Execution Summary
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-4 font-mono text-xs sm:grid-cols-4">
                <div>
                  <span className="text-slate-500">Simulation ID</span>
                  <p className="mt-1 truncate text-slate-200">{result.simulation_id}</p>
                </div>
                <div>
                  <span className="text-slate-500">Channel Mode</span>
                  <p className="mt-1 text-slate-200">{result.channel_mode}</p>
                </div>
                <div>
                  <span className="text-slate-500">Sifting Efficiency</span>
                  <p className="mt-1 text-slate-200">
                    {result.protocol_summary.sifting_efficiency_percent}%
                  </p>
                </div>
                <div>
                  <span className="text-slate-500">Execution Time</span>
                  <p className="mt-1 text-slate-200">{result.execution_time_ms} ms</p>
                </div>
              </div>
            </section>
          )}

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            <KeyLengthFunnel summary={result.protocol_summary} />
            <BitComparisonChart summary={result.bit_comparison_summary} />
            <BasisDistributionChart
              aliceBases={result.alice_bases_summary}
              bobBases={result.bob_bases_summary}
            />
          </div>

          <OTPEncryptionPanel key={result.simulation_id} simulation={result} />

          <BitComparisonTable rows={result.qubit_preview} />
        </div>
      )}
    </div>
  );
};
