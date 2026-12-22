import React from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import type { HealthResponse } from '../types/bb84';

interface DashboardLayoutProps {
  title: string;
  subtitle: string;
  health: HealthResponse | null;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  title,
  subtitle,
  health,
  children,
}) => {
  return (
    <div className="flex min-h-screen flex-col bg-[#060b14] text-slate-100 lg:flex-row">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header title={title} subtitle={subtitle} health={health} />
        <main className="flex-1 p-5 sm:p-6">{children}</main>
      </div>
    </div>
  );
};
