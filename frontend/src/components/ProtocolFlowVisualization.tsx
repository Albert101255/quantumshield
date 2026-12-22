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
    <section className="rounded-xl border border-slate-800 bg-[#0b1220]/60 p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">
            BB84 Quantum Communication Pipeline
          </h3>
          <p className="text-xs text-slate-400">
            Alice encodes single-photon qubits → Quantum Channel → Eve (optional intercept-resend) → Bob measures → Security Auditor
          </p>
        </div>
        {isRunning && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-medium text-cyan-300">
            <span className="h-2 w-2 animate-ping rounded-full bg-cyan-400" />
            Simulating Qubits...
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 items-stretch gap-3 xl:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr_auto_1fr]">
        <AliceNode simulation={simulation} />
        <div className="hidden items-center justify-center text-cyan-500/70 xl:flex">
          <ArrowRight className={`h-5 w-5 ${isRunning ? 'animate-pulse-flow' : ''}`} />
        </div>
        <QuantumChannelNode simulation={simulation} isRunning={isRunning} />
        <div className="hidden items-center justify-center text-cyan-500/70 xl:flex">
          <ArrowRight className={`h-5 w-5 ${isRunning ? 'animate-pulse-flow' : ''}`} />
        </div>
        <EveNode simulation={simulation} configuredEveProb={configuredEveProb} />
        <div className="hidden items-center justify-center text-cyan-500/70 xl:flex">
          <ArrowRight className={`h-5 w-5 ${isRunning ? 'animate-pulse-flow' : ''}`} />
        </div>
        <BobNode simulation={simulation} />
        <div className="hidden items-center justify-center text-cyan-500/70 xl:flex">
          <ArrowRight className={`h-5 w-5 ${isRunning ? 'animate-pulse-flow' : ''}`} />
        </div>
        <SecurityAuditorNode simulation={simulation} />
      </div>
    </section>
  );
};
