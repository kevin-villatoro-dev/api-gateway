import type { GatewayConfig } from '../types/index.js';

export const config: GatewayConfig = {
  port: parseInt(process.env.GATEWAY_PORT || '3000'),
  host: process.env.GATEWAY_HOST || '0.0.0.0',

  services: [
    {
      name: 'users',
      prefix: '/api/users',
      url: process.env.USERS_SERVICE_URL || 'http://localhost:3001',
      healthCheck: '/health',
    },
    {
      name: 'products',
      prefix: '/api/products',
      url: process.env.PRODUCTS_SERVICE_URL || 'http://localhost:3002',
      healthCheck: '/health',
    },
    {
      name: 'orders',
      prefix: '/api/orders',
      url: process.env.ORDERS_SERVICE_URL || 'http://localhost:3003',
      healthCheck: '/health',
    },
  ],

  jwt: {
    secret: process.env.JWT_SECRET || 'gateway-secret-key-change-in-production',
  },

  rateLimit: {
    max: parseInt(process.env.RATE_LIMIT_MAX || '100'),
    timeWindow: process.env.RATE_LIMIT_WINDOW || '1 minute',
  },

  cache: {
    ttl: parseInt(process.env.CACHE_TTL || '10'),
  },
};
