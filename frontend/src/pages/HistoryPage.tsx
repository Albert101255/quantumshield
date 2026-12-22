import React from 'react';
import { RefreshCw } from 'lucide-react';
import { EmptyState } from '../components/EmptyState';
import { SimulationHistoryTable } from '../components/SimulationHistoryTable';
import type { HistoryItem } from '../types/bb84';

interface HistoryPageProps {
  history: HistoryItem[];
  loading: boolean;
  onRefresh: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({
  history,
  loading,
  onRefresh,
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            Simulation Audit History (SQLite)
          </h2>
          <p className="text-xs text-slate-400">
            Metadata and QBER audit logs. Secret keys and OTP messages are never persisted.
          </p>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </button>
      </div>

      {history.length === 0 ? (
        <EmptyState
          title="Simulation History is Empty"
          description="Run simulations in the BB84 Workspace to populate the audit log."
        />
      ) : (
        <SimulationHistoryTable items={history} />
      )}
    </div>
  );
};
