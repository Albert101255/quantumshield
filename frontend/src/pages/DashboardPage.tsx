import React from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Eye,
  KeyRound,
  Percent,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { SimulationHistoryTable } from '../components/SimulationHistoryTable';
import type { HistoryItem } from '../types/bb84';

interface DashboardPageProps {
  history: HistoryItem[];
  loadingHistory: boolean;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  history,
  loadingHistory,
}) => {
  const latest = history[0] ?? null;

  return (
    <div className="space-y-6">
      {/* Hero / Summary Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-800 bg-gradient-to-r from-[#0b1220] to-[#0f172a] p-6 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-medium text-cyan-300">
            <Activity className="h-3.5 w-3.5" />
            Total Simulations Conducted: {history.length}
          </div>
          <h2 className="mt-3 text-xl font-bold tracking-tight text-slate-100">
            QuantumShield — BB84 QKD &amp; Intrusion Detection
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-400">
            Simulate quantum key distribution between Alice and Bob using Qiskit Aer, observe how Eve&apos;s intercept-resend attack disturbs quantum states, and audit QBER against the 11% Shor–Preskill reference threshold.
          </p>
        </div>

        <Link
          to="/workspace"
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400"
        >
          Launch BB84 Workspace
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Quantum Bit Error Rate (QBER)</span>
            <Percent className="h-4 w-4 text-cyan-400" />
          </div>
          <p
            className={`mt-3 font-mono text-2xl font-bold ${
              latest
                ? latest.intrusion_detected
                  ? 'text-red-400'
                  : 'text-emerald-400'
                : 'text-slate-300'
            }`}
          >
            {latest ? `${latest.qber.toFixed(2)}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Reference threshold: 11.0%
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Sifted Key Length</span>
            <KeyRound className="h-4 w-4 text-blue-400" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-slate-100">
            {latest ? `${latest.sifted_key_length} bits` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {latest ? `Final usable: ${latest.final_key_length} bits` : 'No runs yet'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Eve Interception Rate</span>
            <Eye className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-3 font-mono text-2xl font-bold text-slate-100">
            {latest ? `${Math.round(latest.eve_probability * 100)}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {latest
              ? latest.eve_probability > 0
                ? 'Active intercept-resend'
                : 'No active eavesdropper'
              : 'Awaiting simulation'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Security Verdict</span>
            {latest?.intrusion_detected ? (
              <ShieldAlert className="h-4 w-4 text-red-400" />
            ) : (
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            )}
          </div>
          <p
            className={`mt-3 text-xl font-bold ${
              latest
                ? latest.intrusion_detected
                  ? 'text-red-400'
                  : 'text-emerald-400'
                : 'text-slate-300'
            }`}
          >
            {latest ? latest.security_verdict : 'PENDING'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {latest ? latest.verdict_label : 'Run a simulation to audit'}
          </p>
        </div>
      </section>

      {/* Educational Explanation */}
      <section className="rounded-xl border border-slate-800 bg-[#0b1220] p-5">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-cyan-400" />
          <h3 className="text-sm font-semibold text-slate-100">
            How the BB84 Protocol Works
          </h3>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-4 text-xs leading-relaxed text-slate-400 md:grid-cols-3">
          <div className="rounded-lg border border-slate-800/80 bg-[#080e1a] p-3.5">
            <span className="font-semibold text-cyan-300">1. Quantum Encoding</span>
            <p className="mt-1">
              Alice encodes random bits into single photons using two non-orthogonal bases: rectilinear Z (|0⟩, |1⟩) and diagonal X (|+⟩, |−⟩).
            </p>
          </div>
          <div className="rounded-lg border border-slate-800/80 bg-[#080e1a] p-3.5">
            <span className="font-semibold text-blue-300">2. Measurement Disturbance</span>
            <p className="mt-1">
              By the no-cloning theorem, if Eve intercepts and measures a qubit in the wrong basis (50% of the time), she collapses its state and introduces a 25% error rate.
            </p>
          </div>
          <div className="rounded-lg border border-slate-800/80 bg-[#080e1a] p-3.5">
            <span className="font-semibold text-emerald-300">3. Sifting &amp; QBER Audit</span>
            <p className="mt-1">
              Alice and Bob keep only matching bases, publicly compare a 25% sample to compute QBER, discard revealed bits, and abort if QBER &ge; 11%.
            </p>
          </div>
        </div>
      </section>

      {/* Recent Simulation History */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-100">
            Recent Simulation History
          </h3>
          <Link to="/history" className="text-xs font-medium text-cyan-400 hover:underline">
            View all
          </Link>
        </div>
        {loadingHistory ? (
          <div className="rounded-xl border border-slate-800 bg-[#0b1220] p-6 text-xs text-slate-400">
            Loading simulation history...
          </div>
        ) : history.length === 0 ? (
          <EmptyState
            title="No Simulations Recorded Yet"
            description="Run your first BB84 quantum key distribution simulation in the workspace to see live metrics and history."
            action={
              <Link
                to="/workspace"
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-cyan-400"
              >
                Start First Simulation
              </Link>
            }
          />
        ) : (
          <SimulationHistoryTable items={history.slice(0, 5)} />
        )}
      </section>
    </div>
  );
};
