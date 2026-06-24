import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { WebSocket } from 'ws';
import { incrementConnections, decrementConnections, getMetrics } from './metrics.js';

const clients = new Set<WebSocket>();

async function broadcastMetrics() {
  if (clients.size === 0) return;

  const metrics = getMetrics();
  const payload = JSON.stringify(metrics);

  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  }
}

async function websocketPlugin(fastify: FastifyInstance) {
  await fastify.register(import('@fastify/websocket'));

  fastify.get('/ws/metrics', { websocket: true }, (socket: WebSocket) => {
    incrementConnections();
    clients.add(socket);

    socket.on('message', () => {
      const metrics = getMetrics();
      socket.send(JSON.stringify(metrics));
    });

    socket.on('close', () => {
      decrementConnections();
      clients.delete(socket);
    });

    const metrics = getMetrics();
    socket.send(JSON.stringify(metrics));
  });

  setInterval(broadcastMetrics, 1000);
}

export default fp(websocketPlugin, {
  name: 'websocket',
});
