import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';

const API_KEYS = new Map<string, { name: string; rateLimit?: number }>([
  ['demo-key-123', { name: 'Demo User', rateLimit: 100 }],
  ['admin-key-456', { name: 'Admin User', rateLimit: 1000 }],
]);

export async function authPlugin(fastify: FastifyInstance) {
  await fastify.register(import('@fastify/jwt'), {
    secret: process.env.JWT_SECRET || 'gateway-secret-key-change-in-production',
  });

  fastify.decorate('authenticate', async (request: FastifyRequest, reply: FastifyReply) => {
    const authHeader = request.headers.authorization;
    const apiKey = request.headers['x-api-key'] as string;

    if (apiKey) {
      const keyData = API_KEYS.get(apiKey);
      if (!keyData) {
        return reply.status(401).send({
          statusCode: 401,
          error: 'Unauthorized',
          message: 'Invalid API key',
        });
      }
      (request as any).authUser = { id: apiKey, name: keyData.name, type: 'apikey' };
      return;
    }

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return reply.status(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Missing or invalid authorization header',
      });
    }

    try {
      const token = authHeader.substring(7);
      const decoded = await fastify.jwt.verify<{ id: string; name: string }>(token);
      (request as any).authUser = decoded;
    } catch {
      return reply.status(401).send({
        statusCode: 401,
        error: 'Unauthorized',
        message: 'Invalid or expired token',
      });
    }
  });

  fastify.post('/api/auth/token', async (request: FastifyRequest, reply: FastifyReply) => {
    const { username, password } = request.body as { username: string; password: string };

    if (username === 'admin' && password === 'admin123') {
      const token = fastify.jwt.sign({ id: '1', name: 'Admin User' }, { expiresIn: '24h' });
      return { token, user: { id: '1', name: 'Admin User' } };
    }

    if (username === 'user' && password === 'user123') {
      const token = fastify.jwt.sign({ id: '2', name: 'Regular User' }, { expiresIn: '24h' });
      return { token, user: { id: '2', name: 'Regular User' } };
    }

    return reply.status(401).send({
      statusCode: 401,
      error: 'Unauthorized',
      message: 'Invalid credentials',
    });
  });
}

declare module 'fastify' {
  interface FastifyInstance {
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
  interface FastifyRequest {
    authUser?: { id: string; name: string; type?: string };
  }
}

export default fp(authPlugin, {
  name: 'auth',
});
