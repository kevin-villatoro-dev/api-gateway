import { Activity, Zap, AlertTriangle, Wifi } from 'lucide-react';
import type { MetricsData } from '../hooks/useMetrics';
import { cn } from '../lib/utils';

interface MetricsCardsProps {
  metrics: MetricsData;
  connected: boolean;
}

export function MetricsCards({ metrics, connected }: MetricsCardsProps) {
  const totalErrors = Object.values(metrics.errorsByService).reduce((a, b) => a + b, 0);

  const cards = [
    {
      title: 'Solicitudes/s',
      value: metrics.requestsPerSecond,
      icon: Activity,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10',
    },
    {
      title: 'Total Solicitudes',
      value: metrics.totalRequests.toLocaleString(),
      icon: Zap,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10',
    },
    {
      title: 'Conexiones Activas',
      value: metrics.activeConnections,
      icon: Wifi,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10',
    },
    {
      title: 'Errores',
      value: totalErrors,
      icon: AlertTriangle,
      color: 'text-red-500',
      bgColor: 'bg-red-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-[var(--color-text-muted)]">{card.title}</span>
            <div className={cn('p-2 rounded-lg', card.bgColor)}>
              <card.icon className={cn('w-4 h-4', card.color)} />
            </div>
          </div>
          <div className="text-3xl font-bold">{card.value}</div>
        </div>
      ))}
      <div className="col-span-full flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
        <div
          className={cn(
            'w-2 h-2 rounded-full',
            connected ? 'bg-green-500 animate-pulse' : 'bg-red-500'
          )}
        />
        {connected ? 'Conectado al Gateway' : 'Desconectado - Reconectando...'}
      </div>
    </div>
  );
}
