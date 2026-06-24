export interface ServiceConfig {
  name: string;
  prefix: string;
  url: string;
  healthCheck: string;
}

export interface GatewayConfig {
  port: number;
  host: string;
  services: ServiceConfig[];
  jwt: {
    secret: string;
  };
  rateLimit: {
    max: number;
    timeWindow: string;
  };
  cache: {
    ttl: number;
  };
}

export interface MetricsData {
  totalRequests: number;
  activeConnections: number;
  errorsByService: Record<string, number>;
  requestsPerSecond: number;
  recentRequests: number[];
}

export interface RouteConfig {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  service: string;
  auth?: boolean;
  rateLimit?: {
    max: number;
    timeWindow: string;
  };
  cache?: {
    ttl: number;
  };
}
