import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { DashboardLayout } from './components/DashboardLayout';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DashboardPage } from './pages/DashboardPage';
import { HistoryPage } from './pages/HistoryPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { bb84Api } from './services/api';
import type { HealthResponse, HistoryItem } from './types/bb84';

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': {
    title: 'Security Overview Dashboard',
    subtitle: 'Real-time BB84 QKD telemetry, QBER status, and recent audit runs',
  },
  '/workspace': {
    title: 'BB84 Simulation Workspace',
    subtitle: 'Configure quantum channel, Eve intercept-resend, and OTP distillation',
  },
  '/analytics': {
    title: 'Sweep & Noise Analytics',
    subtitle: 'Monte Carlo QBER vs Eve probability curves and channel benchmarks',
  },
  '/history': {
    title: 'Simulation History',
    subtitle: 'Persistent SQLite audit trail of past BB84 quantum key exchanges',
  },
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const items = await bb84Api.getHistory(50);
      setHistory(items);
    } catch {
      // Backend may still be starting; keep empty state gracefully
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    bb84Api.health().then(setHealth).catch(() => setHealth(null));
    loadHistory();
  }, [loadHistory]);

  const meta = ROUTE_META[location.pathname] ?? ROUTE_META['/'];

  return (
    <DashboardLayout title={meta.title} subtitle={meta.subtitle} health={health}>
      <Routes>
        <Route
          path="/"
          element={<DashboardPage history={history} loadingHistory={loadingHistory} />}
        />
        <Route
          path="/workspace"
          element={<WorkspacePage onSimulationComplete={loadHistory} />}
        />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route
          path="/history"
          element={
            <HistoryPage
              history={history}
              loading={loadingHistory}
              onRefresh={loadHistory}
            />
          }
        />
      </Routes>
    </DashboardLayout>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}

export default App;
