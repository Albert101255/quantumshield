import React from 'react';
import { ArrowRight } from 'lucide-react';
import { AliceNode } from './AliceNode';
import { QuantumChannelNode } from './QuantumChannelNode';
import { EveNode } from './EveNode';
import { BobNode } from './BobNode';
import { SecurityAuditorNode } from './SecurityAuditorNode';
import type { SimulationResponse } from '../types/bb84';

interface ProtocolFlowVisualizationProps {
  simulation: SimulationResponse | null;
  configuredEveProb: number;
  isRunning: boolean;
}

export const ProtocolFlowVisualization: React.FC<ProtocolFlowVisualizationProps> = ({
  simulation,
  configuredEveProb,
  isRunning,
}) => {
  return (
    <section className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-[15px] font-semibold text-[var(--text-primary)]">
            Protocol Execution Flow
          </h2>
          <p className="text-[12px] text-[var(--text-secondary)]">
            Alice encodes qubits → Quantum Channel → Eve (optional intercept-resend) → Bob measures → Security Auditor
          </p>
        </div>
        {isRunning && (
          <span className="font-mono text-[11px] font-medium text-[var(--accent-primary)]">
            Executing circuits...
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 items-stretch gap-2.5 xl:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr]">
        <AliceNode simulation={simulation} />
        <div className="hidden items-center justify-center text-[var(--text-muted)] xl:flex">
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </div>
        <QuantumChannelNode simulation={simulation} isRunning={isRunning} />
        <div className="hidden items-center justify-center text-[var(--text-muted)] xl:flex">
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </div>
        <EveNode simulation={simulation} configuredEveProb={configuredEveProb} />
        <div className="hidden items-center justify-center text-[var(--text-muted)] xl:flex">
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </div>
        <BobNode simulation={simulation} />
        <div className="hidden items-center justify-center text-[var(--text-muted)] xl:flex">
          <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
        </div>
        <SecurityAuditorNode simulation={simulation} />
      </div>
    </section>
  );
};
