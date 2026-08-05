import Fastify from 'fastify';

const fastify = Fastify({ logger: true });

interface Order {
  id: string;
  userId: string;
  productId: string;
  quantity: number;
  total: number;
  status: string;
  createdAt: string;
}

const orders: Order[] = [
  { id: '1', userId: '1', productId: '1', quantity: 1, total: 999.99, status: 'completed', createdAt: new Date().toISOString() },
  { id: '2', userId: '2', productId: '2', quantity: 2, total: 299.98, status: 'pending', createdAt: new Date().toISOString() },
];

let shouldFail = false;

fastify.get('/health', async () => ({ status: 'healthy', service: 'orders' }));

fastify.post('/api/orders/simulate-error', async () => {
  shouldFail = !shouldFail;
  return { simulateErrors: shouldFail };
});

fastify.get('/api/orders', async (request, reply) => {
  if (shouldFail && Math.random() > 0.5) {
    return reply.status(500).send({ error: 'Error interno del servidor' });
  }
  return orders;
});

fastify.get('/api/orders/:id', async (request, reply) => {
  if (shouldFail && Math.random() > 0.7) {
    return reply.status(500).send({ error: 'Error interno del servidor' });
  }

  const { id } = request.params as { id: string };
  const order = orders.find((o) => o.id === id);
  if (!order) return reply.status(404).send({ error: 'Orden no encontrada' });
  return order;
});

fastify.post('/api/orders', async (request, reply) => {
  if (shouldFail && Math.random() > 0.6) {
    return reply.status(500).send({ error: 'Error interno del servidor' });
  }

  const { userId, productId, quantity, total } = request.body as Omit<Order, 'id' | 'status' | 'createdAt'>;
  const newOrder: Order = {
    id: String(orders.length + 1),
    userId,
    productId,
    quantity,
    total,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  orders.push(newOrder);
  return reply.status(201).send(newOrder);
});

fastify.put('/api/orders/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) return reply.status(404).send({ error: 'Orden no encontrada' });

  const updates = request.body as Partial<Order>;
  orders[index] = { ...orders[index], ...updates };
  return orders[index];
});

const PORT = parseInt(process.env.ORDERS_PORT || '3003');
const HOST = process.env.HOST || '0.0.0.0';

fastify.listen({ port: PORT, host: HOST }, (err) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  console.log(`🛒 Orders Service running on http://${HOST}:${PORT}`);
});
