import type { FastifyInstance } from 'fastify';
import type { MetricsData } from '../types/index.js';

const metrics: MetricsData = {
  totalRequests: 0,
  activeConnections: 0,
  errorsByService: {},
  requestsPerSecond: 0,
  recentRequests: [],
};

let requestTimestamps: number[] = [];

export function incrementRequests() {
  metrics.totalRequests++;
  const now = Date.now();
  requestTimestamps.push(now);
  requestTimestamps = requestTimestamps.filter((t) => now - t < 1000);
  metrics.requestsPerSecond = requestTimestamps.length;
}

export function incrementErrors(service: string) {
  metrics.errorsByService[service] = (metrics.errorsByService[service] || 0) + 1;
}

export function incrementConnections() {
  metrics.activeConnections++;
}

export function decrementConnections() {
  metrics.activeConnections = Math.max(0, metrics.activeConnections - 1);
}

export function getMetrics(): MetricsData {
  return { ...metrics };
}

export async function metricsPlugin(fastify: FastifyInstance) {
  fastify.get('/api/metrics', async () => {
    return getMetrics();
  });
}
