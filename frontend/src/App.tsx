import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { DashboardLayout } from './components/DashboardLayout';
import { useTheme } from './hooks/useTheme';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { DashboardPage } from './pages/DashboardPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { HistoryPage } from './pages/HistoryPage';
import { WorkspacePage } from './pages/WorkspacePage';
import { bb84Api } from './services/api';
import type { HealthResponse, HistoryItem } from './types/bb84';

const ROUTE_TITLES: Record<string, string> = {
  '/': 'Overview',
  '/workspace': 'BB84 Simulator',
  '/analytics': 'Security Analysis',
  '/history': 'Simulation History',
  '/docs': 'Documentation',
};

const AppShell: React.FC = () => {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const items = await bb84Api.getHistory(50);
      setHistory(items);
    } catch {
      // Backend may be unavailable; keep empty state gracefully
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    bb84Api.health().then(setHealth).catch(() => setHealth(null));
    loadHistory();
  }, [loadHistory]);

  const pageTitle = ROUTE_TITLES[location.pathname] ?? 'Overview';

  return (
    <DashboardLayout
      pageTitle={pageTitle}
      health={health}
      theme={theme}
      onToggleTheme={toggleTheme}
    >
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
        <Route path="/docs" element={<DocumentationPage />} />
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
