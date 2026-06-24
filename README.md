# API Gateway - Centralized Microservices Orchestration

A centralized API Gateway built with Fastify + TypeScript for orchestrating multiple microservices with a real-time monitoring dashboard.

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                  DASHBOARD (React)                   │
│   shadcn/ui + Recharts + WebSocket                  │
└──────────────────────┬──────────────────────────────┘
                       │ WebSocket + REST
┌──────────────────────▼──────────────────────────────┐
│                 API GATEWAY (Fastify)                │
├─────────────────────────────────────────────────────┤
│  ┌─────────┐ ┌──────────┐ ┌───────────┐ ┌────────┐ │
│  │  Auth   │ │Rate Limit│ │   Cache   │ │ Logger │ │
│  │ Plugin  │ │  Plugin  │ │  Plugin   │ │ Plugin │ │
│  └─────────┘ └──────────┘ └───────────┘ └────────┘ │
├─────────────────────────────────────────────────────┤
│              Router (Dynamic/Config)                 │
│   /api/users/* ──► users-service                    │
│   /api/products/* ──► products-service              │
│   /api/orders/* ──► orders-service                  │
└──────┬──────────────┬──────────────┬────────────────┘
       │              │              │
┌──────▼────┐  ┌──────▼────┐  ┌─────▼─────┐
│  Users    │  │ Products  │  │  Orders   │
│  Service  │  │  Service  │  │  Service  │
└───────────┘  └───────────┘  └───────────┘
```

## Features

- **Reverse Proxy**: Routes requests to appropriate microservices
- **Rate Limiting**: Configurable rate limiting per client (IP or API key)
- **JWT Authentication**: Token-based auth with API key support
- **Response Caching**: In-memory caching with configurable TTL
- **Real-time Metrics**: WebSocket-based metrics streaming
- **Error Tracking**: Per-service error counting
- **Service Health Checks**: Automatic health monitoring

## Quick Start

### Prerequisites

- Node.js 18+ (recommended: 20+)
- npm 9+

### Installation

```bash
# Install all dependencies
npm run install:all
```

### Running the Services

```bash
# Start all services (gateway + microservices)
npm run dev
```

This will start:
- **API Gateway**: http://localhost:3000
- **Users Service**: http://localhost:3001
- **Products Service**: http://localhost:3002
- **Orders Service**: http://localhost:3003

### Running the Dashboard

In a separate terminal:

```bash
cd dashboard
npm run dev
```

Dashboard will be available at: http://localhost:5173

## API Endpoints

### Gateway Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Gateway health check |
| GET | `/api/metrics` | Current metrics snapshot |
| GET | `/api/config` | Gateway configuration |
| POST | `/api/auth/token` | Get JWT token |
| DELETE | `/api/cache` | Clear response cache |
| WS | `/ws/metrics` | Real-time metrics stream |

### Authentication

#### Get JWT Token
```bash
curl -X POST http://localhost:3000/api/auth/token \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

#### Using JWT Token
```bash
curl http://localhost:3000/api/users \
  -H "Authorization: Bearer <token>"
```

#### Using API Key
```bash
curl http://localhost:3000/api/users \
  -H "X-API-Key: demo-key-123"
```

### Microservice Endpoints

#### Users Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List all users |
| GET | `/api/users/:id` | Get user by ID |
| POST | `/api/users` | Create user |
| PUT | `/api/users/:id` | Update user |
| DELETE | `/api/users/:id` | Delete user |

#### Products Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | List all products |
| GET | `/api/products/:id` | Get product by ID |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |

#### Orders Service
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List all orders |
| GET | `/api/orders/:id` | Get order by ID |
| POST | `/api/orders` | Create order |
| PUT | `/api/orders/:id` | Update order |
| POST | `/api/orders/simulate-error` | Toggle error simulation |

## Configuration

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `GATEWAY_PORT` | `3000` | Gateway port |
| `GATEWAY_HOST` | `0.0.0.0` | Gateway host |
| `JWT_SECRET` | `gateway-secret-key-change-in-production` | JWT secret |
| `RATE_LIMIT_MAX` | `100` | Max requests per window |
| `RATE_LIMIT_WINDOW` | `1 minute` | Rate limit window |
| `CACHE_TTL` | `10` | Cache TTL in seconds |
| `USERS_SERVICE_URL` | `http://localhost:3001` | Users service URL |
| `PRODUCTS_SERVICE_URL` | `http://localhost:3002` | Products service URL |
| `ORDERS_SERVICE_URL` | `http://localhost:3003` | Orders service URL |

## Dashboard Features

- **Real-time Metrics**: Requests/second, total requests, active connections
- **Traffic Chart**: Live visualization of request rate over 60 seconds
- **Error Tracking**: Per-service error counts with bar chart
- **Service Status**: Health indicators for all microservices
- **Auto-reconnection**: WebSocket auto-reconnect on disconnect

## Project Structure

```
api_gateway/
├── gateway/                    # Fastify Gateway
│   ├── src/
│   │   ├── plugins/           # Auth, RateLimit, Cache, Logger, Metrics
│   │   ├── routes/            # Route definitions
│   │   ├── config/            # Centralized configuration
│   │   └── index.ts           # Entry point
│   └── package.json
├── dashboard/                  # React Dashboard
│   ├── src/
│   │   ├── components/        # UI components
│   │   ├── hooks/             # Custom hooks
│   │   └── lib/               # Utilities
│   └── package.json
├── services/                   # Microservices
│   ├── users-service/
│   ├── products-service/
│   └── orders-service/
└── package.json                # Root package.json
```

## License

MIT
