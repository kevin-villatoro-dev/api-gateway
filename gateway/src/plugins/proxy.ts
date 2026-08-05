import type { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import { config } from '../config/index.js';
import { incrementErrors } from './metrics.js';

async function proxyPlugin(fastify: FastifyInstance) {
  for (const service of config.services) {
    fastify.all(`${service.prefix}/*`, async (request, reply) => {
      try {
        const targetUrl = `${service.url}${request.url}`;
        const response = await fetch(targetUrl, {
          method: request.method,
          headers: {
            ...request.headers,
            host: new URL(service.url).host,
          },
          body: ['POST', 'PUT', 'PATCH'].includes(request.method)
            ? JSON.stringify(request.body)
            : undefined,
        });

        const data = await response.text();
        reply.status(response.status);

        response.headers.forEach((value, key) => {
          if (key !== 'transfer-encoding' && key !== 'content-length') {
            reply.header(key, value);
          }
        });

        reply.send(data);
      } catch (error) {
        incrementErrors(service.name);
        reply.status(502).send({
          statusCode: 502,
          error: 'Bad Gateway',
          message: `Servicio ${service.name} no disponible`,
        });
      }
    });

    fastify.get(`${service.prefix}/health`, async () => {
      try {
        const response = await fetch(`${service.url}/health`);
        const data = await response.json();
        return { service: service.name, status: 'up', upstream: data };
      } catch {
        return { service: service.name, status: 'down' };
      }
    });
  }
}

export default fp(proxyPlugin, {
  name: 'proxy',
});
