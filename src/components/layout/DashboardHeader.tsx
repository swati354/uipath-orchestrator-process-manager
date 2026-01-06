import React from 'react';
import { Activity } from 'lucide-react';
export function DashboardHeader() {
  return (
    <header className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-[#FA4616] to-[#E55A1B] shadow-lg">
          <Activity className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            UiPath Orchestrator Process Manager
          </h1>
          <p className="text-muted-foreground">
            View and manage automation processes from your UiPath Orchestrator
          </p>
        </div>
      </div>
    </header>
  );
}