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
      <div>
        <h1 className="text-[24px] font-semibold tracking-tight text-[var(--text-primary)]">
          BB84 Simulator
        </h1>
        <p className="mt-0.5 text-[13px] text-[var(--text-secondary)]">
          Configure quantum transmission parameters, execute circuits on Qiskit Aer, and audit key distillation.
        </p>
      </div>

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
          title="No active simulation"
          description="Adjust the experiment parameters above and click Run simulation to execute the BB84 protocol."
        />
      )}

      {!isRunning && result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <QBERGauge
              qber={result.qber}
              ciLower={result.qber_ci_lower}
              ciUpper={result.qber_ci_upper}
              threshold={result.qber_threshold}
              sampleSize={result.verification_sample_size}
              numErrors={result.verification_errors}
              intrusionDetected={result.intrusion_detected}
            />
            <SecurityVerdictCard simulation={result} />
          </div>

          {showTechDetails && (
            <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
              <h3 className="text-[14px] font-semibold text-[var(--text-primary)]">
                Technical Execution Metadata
              </h3>
              <dl className="mt-3 grid grid-cols-2 gap-4 font-mono text-[12px] sm:grid-cols-4">
                <div>
                  <dt className="font-sans text-[11px] text-[var(--text-muted)]">
                    Simulation ID
                  </dt>
                  <dd className="mt-1 truncate text-[var(--text-primary)]">
                    {result.simulation_id}
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[11px] text-[var(--text-muted)]">
                    Channel Mode
                  </dt>
                  <dd className="mt-1 text-[var(--text-primary)]">{result.channel_mode}</dd>
                </div>
                <div>
                  <dt className="font-sans text-[11px] text-[var(--text-muted)]">
                    Sifting Efficiency
                  </dt>
                  <dd className="mt-1 tabular-nums text-[var(--text-primary)]">
                    {result.protocol_summary.sifting_efficiency_percent}%
                  </dd>
                </div>
                <div>
                  <dt className="font-sans text-[11px] text-[var(--text-muted)]">
                    Execution Time
                  </dt>
                  <dd className="mt-1 tabular-nums text-[var(--text-primary)]">
                    {result.execution_time_ms} ms
                  </dd>
                </div>
              </dl>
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
