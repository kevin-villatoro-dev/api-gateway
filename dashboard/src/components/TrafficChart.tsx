import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { MetricsData } from '../hooks/useMetrics';

interface TrafficChartProps {
  metrics: MetricsData;
}

export function TrafficChart({ metrics }: TrafficChartProps) {
  const data = (metrics.recentRequests || []).map((value, index) => ({
    time: index,
    requests: value,
  }));

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
      <h3 className="text-lg font-semibold mb-4">Tráfico (Últimos 60s)</h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2a2a3a" />
            <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
            <YAxis stroke="#94a3b8" fontSize={12} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#1a1a25',
                border: '1px solid #2a2a3a',
                borderRadius: '8px',
              }}
            />
            <Line
              type="monotone"
              dataKey="requests"
              stroke="#6366f1"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
