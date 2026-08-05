import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';

interface CacheEntry {
  data: unknown;
  expiry: number;
}

const cache = new Map<string, CacheEntry>();

function getCacheKey(request: FastifyRequest): string {
  return `${request.method}:${request.url}`;
}

function cleanupExpiredCache() {
  const now = Date.now();
  for (const [key, entry] of cache.entries()) {
    if (entry.expiry < now) {
      cache.delete(key);
    }
  }
}

setInterval(cleanupExpiredCache, 30000);

export async function cachePlugin(fastify: FastifyInstance) {
  const ttl = parseInt(process.env.CACHE_TTL || '10') * 1000;

  fastify.addHook('onRequest', async (request: FastifyRequest, reply: FastifyReply) => {
    if (request.method !== 'GET') return;

    const cacheKey = getCacheKey(request);
    const entry = cache.get(cacheKey);

    if (entry && entry.expiry > Date.now()) {
      reply.header('X-Cache', 'HIT');
      reply.send(entry.data);
      reply.hijack();
      return;
    }

    reply.header('X-Cache', 'MISS');
  });

  fastify.addHook('onSend', async (request: FastifyRequest, reply: FastifyReply, payload: string) => {
    if (request.method !== 'GET') return payload;

    const statusCode = reply.statusCode;
    if (statusCode >= 200 && statusCode < 300) {
      const cacheKey = getCacheKey(request);
      cache.set(cacheKey, {
        data: JSON.parse(payload),
        expiry: Date.now() + ttl,
      });
    }

    return payload;
  });

  fastify.delete('/api/cache', async () => {
    cache.clear();
    return { message: 'Caché limpiada' };
  });
}

export default fp(cachePlugin, {
  name: 'cache',
});
