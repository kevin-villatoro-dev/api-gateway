import Fastify from 'fastify';

const fastify = Fastify({ logger: true });

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
}

const products: Product[] = [
  { id: '1', name: 'Laptop', price: 999.99, stock: 50, category: 'Electronics' },
  { id: '2', name: 'Headphones', price: 149.99, stock: 200, category: 'Electronics' },
  { id: '3', name: 'Desk Chair', price: 299.99, stock: 75, category: 'Furniture' },
  { id: '4', name: 'Keyboard', price: 79.99, stock: 150, category: 'Electronics' },
];

fastify.get('/health', async () => ({ status: 'healthy', service: 'products' }));

fastify.get('/api/products', async () => products);

fastify.get('/api/products/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const product = products.find((p) => p.id === id);
  if (!product) return reply.status(404).send({ error: 'Product not found' });
  return product;
});

fastify.post('/api/products', async (request, reply) => {
  const { name, price, stock, category } = request.body as Omit<Product, 'id'>;
  const newProduct: Product = {
    id: String(products.length + 1),
    name,
    price,
    stock: stock || 0,
    category: category || 'Uncategorized',
  };
  products.push(newProduct);
  return reply.status(201).send(newProduct);
});

fastify.put('/api/products/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return reply.status(404).send({ error: 'Product not found' });

  const updates = request.body as Partial<Product>;
  products[index] = { ...products[index], ...updates };
  return products[index];
});

fastify.delete('/api/products/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return reply.status(404).send({ error: 'Product not found' });

  products.splice(index, 1);
  return { message: 'Product deleted' };
});

const PORT = parseInt(process.env.PRODUCTS_PORT || '3002');
const HOST = process.env.HOST || '0.0.0.0';

fastify.listen({ port: PORT, host: HOST }, (err) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  console.log(`📦 Products Service running on http://${HOST}:${PORT}`);
});
