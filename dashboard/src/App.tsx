import { Shield, Activity } from 'lucide-react';
import { useMetrics } from './hooks/useMetrics';
import { MetricsCards } from './components/MetricsCards';
import { TrafficChart } from './components/TrafficChart';
import { ErrorsByService } from './components/ErrorsByService';
import { ServiceStatus } from './components/ServiceStatus';

function App() {
  const { metrics, connected } = useMetrics();

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-[var(--color-primary)]/10 rounded-lg">
              <Shield className="w-6 h-6 text-[var(--color-primary)]" />
            </div>
            <div>
              <h1 className="text-xl font-bold">API Gateway</h1>
              <p className="text-sm text-[var(--color-text-muted)]">Dashboard de Monitoreo en Tiempo Real</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
              <Activity className="w-4 h-4" />
              <span>Puerto 3000</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <MetricsCards metrics={metrics} connected={connected} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <TrafficChart metrics={metrics} />
          </div>
          <div>
            <ServiceStatus />
          </div>
        </div>

        <ErrorsByService metrics={metrics} />

        <footer className="text-center text-sm text-[var(--color-text-muted)] py-4 border-t border-[var(--color-border)]">
          API Gateway Dashboard - Construido con Fastify + React
        </footer>
      </main>
    </div>
  );
}

export default App;
