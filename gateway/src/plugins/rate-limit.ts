import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

function getClientKey(request: FastifyRequest): string {
  const apiKey = request.headers['x-api-key'] as string;
  if (apiKey) return `apikey:${apiKey}`;
  return `ip:${request.ip}`;
}

function cleanupExpiredEntries() {
  const now = Date.now();
  for (const key in store) {
    if (store[key].resetTime < now) {
      delete store[key];
    }
  }
}

setInterval(cleanupExpiredEntries, 60000);

export async function rateLimitPlugin(fastify: FastifyInstance) {
  fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    const max = parseInt(process.env.RATE_LIMIT_MAX || '100');
    const timeWindowMs = parseTimeWindow(process.env.RATE_LIMIT_WINDOW || '1 minute');
    const key = getClientKey(request);

    if (!store[key] || store[key].resetTime < Date.now()) {
      store[key] = {
        count: 0,
        resetTime: Date.now() + timeWindowMs,
      };
    }

    store[key].count++;

    const remaining = Math.max(0, max - store[key].count);
    const resetInSeconds = Math.ceil((store[key].resetTime - Date.now()) / 1000);

    reply.header('X-RateLimit-Limit', max);
    reply.header('X-RateLimit-Remaining', remaining);
    reply.header('X-RateLimit-Reset', resetInSeconds);

    if (store[key].count > max) {
      reply.status(429).send({
        statusCode: 429,
        error: 'Demasiadas solicitudes',
        message: `Límite de tasa excedido, reintentar en ${resetInSeconds} segundos`,
      });
    }
  });
}

function parseTimeWindow(window: string): number {
  const match = window.match(/^(\d+)\s*(second|minute|hour|day)s?$/);
  if (!match) return 60000;

  const value = parseInt(match[1]);
  const unit = match[2];

  switch (unit) {
    case 'second': return value * 1000;
    case 'minute': return value * 60 * 1000;
    case 'hour': return value * 60 * 60 * 1000;
    case 'day': return value * 24 * 60 * 60 * 1000;
    default: return 60000;
  }
}

export default fp(rateLimitPlugin, {
  name: 'rate-limit',
});
