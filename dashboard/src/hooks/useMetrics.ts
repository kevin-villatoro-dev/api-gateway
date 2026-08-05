import { useEffect, useState, useRef, useCallback } from 'react';

export interface MetricsData {
  totalRequests: number;
  activeConnections: number;
  errorsByService: Record<string, number>;
  requestsPerSecond: number;
  recentRequests: number[];
}

export function useMetrics() {
  const [metrics, setMetrics] = useState<MetricsData>({
    totalRequests: 0,
    activeConnections: 0,
    errorsByService: {},
    requestsPerSecond: 0,
    recentRequests: [],
  });
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    try {
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//localhost:3000/ws/metrics`);

      ws.onopen = () => {
        setConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setMetrics((prev) => ({
            ...data,
            recentRequests: [...(prev.recentRequests || []).slice(-59), data.requestsPerSecond],
          }));
        } catch {
          console.error('Error al parsear métricas');
        }
      };

      ws.onclose = () => {
        setConnected(false);
        setTimeout(connect, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };

      wsRef.current = ws;
    } catch {
      setTimeout(connect, 3000);
    }
  }, []);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
    };
  }, [connect]);

  return { metrics, connected };
}
