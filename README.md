# API Gateway - Orquestación Centralizada de Microservicios

Un API Gateway centralizado construido con Fastify + TypeScript para orquestar múltiples microservicios con un dashboard de monitoreo en tiempo real.

## Dashboard

![Dashboard de Monitoreo](docs/dashboard.png)

## Arquitectura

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

## Características

- **Proxy Inverso**: Enruta las solicitudes a los microservicios correspondientes
- **Limitación de Tasa**: Limitación configurable por cliente (IP o API key)
- **Autenticación JWT**: Autenticación basada en tokens con soporte para API key
- **Caché de Respuestas**: Caché en memoria con TTL configurable
- **Métricas en Tiempo Real**: Streaming de métricas vía WebSocket
- **Seguimiento de Errores**: Conteo de errores por servicio
- **Verificación de Salud**: Monitoreo automático de salud de servicios

## Inicio Rápido

### Prerrequisitos

- Node.js 18+ (recomendado: 20+)
- npm 9+

### Instalación

```bash
# Instalar todas las dependencias
npm run install:all
```

### Ejecutar los Servicios

```bash
# Iniciar todos los servicios (gateway + microservicios)
npm run dev
```

Esto iniciará:
- **API Gateway**: http://localhost:3000
- **Servicio de Usuarios**: http://localhost:3001
- **Servicio de Productos**: http://localhost:3002
- **Servicio de Órdenes**: http://localhost:3003

### Ejecutar el Dashboard

En una terminal separada:

```bash
cd dashboard
npm run dev
```

El dashboard estará disponible en: http://localhost:5173

## Endpoints de la API

### Health Check

![API Health Check](docs/api-health.png)

### Métricas

![API Metrics](docs/api-metrics.png)

### Endpoints del Gateway

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/health` | Verificación de salud del gateway |
| GET | `/api/metrics` | Captura de métricas actuales |
| GET | `/api/config` | Configuración del gateway |
| POST | `/api/auth/token` | Obtener token JWT |
| DELETE | `/api/cache` | Limpiar caché de respuestas |
| WS | `/ws/metrics` | Streaming de métricas en tiempo real |

### Autenticación

#### Obtener Token JWT
```bash
curl -X POST http://localhost:3000/api/auth/token \
  -H "Content-Type: application/json" \
  -d '{"username": "admin", "password": "admin123"}'
```

#### Usar Token JWT
```bash
curl http://localhost:3000/api/users \
  -H "Authorization: Bearer <token>"
```

#### Usar API Key
```bash
curl http://localhost:3000/api/users \
  -H "X-API-Key: demo-key-123"
```

### Endpoints de los Microservicios

#### Servicio de Usuarios
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/users` | Listar todos los usuarios |
| GET | `/api/users/:id` | Obtener usuario por ID |
| POST | `/api/users` | Crear usuario |
| PUT | `/api/users/:id` | Actualizar usuario |
| DELETE | `/api/users/:id` | Eliminar usuario |

#### Servicio de Productos
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/products` | Listar todos los productos |
| GET | `/api/products/:id` | Obtener producto por ID |
| POST | `/api/products` | Crear producto |
| PUT | `/api/products/:id` | Actualizar producto |
| DELETE | `/api/products/:id` | Eliminar producto |

#### Servicio de Órdenes
| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/api/orders` | Listar todas las órdenes |
| GET | `/api/orders/:id` | Obtener orden por ID |
| POST | `/api/orders` | Crear orden |
| PUT | `/api/orders/:id` | Actualizar orden |
| POST | `/api/orders/simulate-error` | Alternar simulación de error |

## Configuración

### Variables de Entorno

Copia `.env.example` a `.env` y ajusta según tu entorno:

```bash
cp .env.example .env
```

| Variable | Valor por Defecto | Descripción |
|----------|---------|-------------|
| `GATEWAY_PORT` | `3000` | Puerto del gateway |
| `GATEWAY_HOST` | `0.0.0.0` | Host del gateway |
| `JWT_SECRET` | `gateway-secret-key-change-in-production` | Secreto JWT |
| `RATE_LIMIT_MAX` | `100` | Máximo de solicitudes por ventana |
| `RATE_LIMIT_WINDOW` | `1 minute` | Ventana de limitación de tasa |
| `CACHE_TTL` | `10` | TTL de la caché en segundos |
| `USERS_SERVICE_URL` | `http://localhost:3001` | URL del servicio de usuarios |
| `PRODUCTS_SERVICE_URL` | `http://localhost:3002` | URL del servicio de productos |
| `ORDERS_SERVICE_URL` | `http://localhost:3003` | URL del servicio de órdenes |
| `USERS_PORT` | `3001` | Puerto del servicio de usuarios |
| `PRODUCTS_PORT` | `3002` | Puerto del servicio de productos |
| `ORDERS_PORT` | `3003` | Puerto del servicio de órdenes |

## Características del Dashboard

- **Métricas en Tiempo Real**: Solicitudes/segundo, total de solicitudes, conexiones activas
- **Gráfico de Tráfico**: Visualización en vivo de la tasa de solicitudes en 60 segundos
- **Seguimiento de Errores**: Conteo de errores por servicio con gráfico de barras
- **Estado de Servicios**: Indicadores de salud para todos los microservicios
- **Reconexión Automática**: Reconexión automática del WebSocket al desconectarse

## Estructura del Proyecto

```
api_gateway/
├── .env.example              # Variables de entorno (referencia)
├── .env                      # Variables de entorno (configuración local)
├── docs/                     # Capturas y documentación
│   ├── dashboard.png
│   ├── api-health.png
│   └── api-metrics.png
├── gateway/                    # Gateway Fastify
│   ├── src/
│   │   ├── plugins/           # Auth, RateLimit, Cache, Logger, Metrics
│   │   ├── routes/            # Definición de rutas
│   │   ├── config/            # Configuración centralizada
│   │   └── index.ts           # Punto de entrada
│   └── package.json
├── dashboard/                  # Dashboard React
│   ├── src/
│   │   ├── components/        # Componentes de UI
│   │   ├── hooks/             # Hooks personalizados
│   │   └── lib/               # Utilidades
│   └── package.json
├── services/                   # Microservicios
│   ├── users-service/
│   ├── products-service/
│   └── orders-service/
└── package.json                # package.json raíz
```

## Licencia

MIT
