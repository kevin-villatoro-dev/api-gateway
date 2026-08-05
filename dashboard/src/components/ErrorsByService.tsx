import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { MetricsData } from '../hooks/useMetrics';

interface ErrorsByServiceProps {
  metrics: MetricsData;
}

const COLORS = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#6366f1'];

export function ErrorsByService({ metrics }: ErrorsByServiceProps) {
  const data = Object.entries(metrics.errorsByService).map(([service, count]) => ({
    service,
    errors: count,
  }));

  if (data.length === 0) {
    return (
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
        <h3 className="text-lg font-semibold mb-4">Errores por Servicio</h3>
        <div className="h-[300px] flex items-center justify-center text-[var(--color-text-muted)]">
          No hay errores registrados aún
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
      <h3 className="text-lg font-semibold mb-4">Errores por Servicio</h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
            <XAxis dataKey="service" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1a25',
                border: '1px solid #2a2a3a',
                borderRadius: '8px',
              }}
            />
            <Bar dataKey="errors" radius={[4, 4, 0, 0]}>
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
