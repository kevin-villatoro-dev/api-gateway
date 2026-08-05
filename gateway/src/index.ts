import Fastify from 'fastify';
import cors from '@fastify/cors';
import { config } from './config/index.js';
import { metricsPlugin, incrementRequests } from './plugins/metrics.js';
import rateLimitPlugin from './plugins/rate-limit.js';
import cachePlugin from './plugins/cache.js';
import authPlugin from './plugins/auth.js';
import proxyPlugin from './plugins/proxy.js';
import websocketPlugin from './plugins/websocket.js';

const fastify = Fastify({
  logger: {
    level: 'info',
    transport: {
      target: 'pino-pretty',
      options: { colorize: true },
    },
  },
});

await fastify.register(cors, {
  origin: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key'],
});

await fastify.register(metricsPlugin);
await fastify.register(authPlugin);
await fastify.register(rateLimitPlugin);
await fastify.register(cachePlugin);
await fastify.register(websocketPlugin);

fastify.addHook('onRequest', async () => {
  incrementRequests();
});

fastify.get('/api/health', async () => {
  return {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    services: config.services.map((s) => ({
      name: s.name,
      url: s.url,
    })),
  };
});

fastify.get('/api/config', async () => {
  return {
    rateLimit: {
      max: config.rateLimit.max,
      timeWindow: config.rateLimit.timeWindow,
    },
    cache: {
      ttl: config.cache.ttl,
    },
    services: config.services.map((s) => ({
      name: s.name,
      prefix: s.prefix,
    })),
  };
});

await fastify.register(proxyPlugin);

async function start() {
  try {
    await fastify.listen({ port: config.port, host: config.host });
    console.log(`🚀 API Gateway ejecutándose en http://${config.host}:${config.port}`);
    console.log(`📊 Métricas: http://${config.host}:${config.port}/api/metrics`);
    console.log(`🔌 WebSocket: ws://${config.host}:${config.port}/ws/metrics`);
    console.log(`🔑 Token de auth: POST http://${config.host}:${config.port}/api/auth/token`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();
