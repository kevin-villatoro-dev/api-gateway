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
  { id: '1', name: 'Portátil', price: 999.99, stock: 50, category: 'Electrónica' },
  { id: '2', name: 'Auriculares', price: 149.99, stock: 200, category: 'Electrónica' },
  { id: '3', name: 'Silla de Escritorio', price: 299.99, stock: 75, category: 'Muebles' },
  { id: '4', name: 'Teclado', price: 79.99, stock: 150, category: 'Electrónica' },
];

fastify.get('/health', async () => ({ status: 'healthy', service: 'products' }));

fastify.get('/api/products', async () => products);

fastify.get('/api/products/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const product = products.find((p) => p.id === id);
  if (!product) return reply.status(404).send({ error: 'Producto no encontrado' });
  return product;
});

fastify.post('/api/products', async (request, reply) => {
  const { name, price, stock, category } = request.body as Omit<Product, 'id'>;
  const newProduct: Product = {
    id: String(products.length + 1),
    name,
    price,
    stock: stock || 0,
    category: category || 'Sin categoría',
  };
  products.push(newProduct);
  return reply.status(201).send(newProduct);
});

fastify.put('/api/products/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return reply.status(404).send({ error: 'Producto no encontrado' });

  const updates = request.body as Partial<Product>;
  products[index] = { ...products[index], ...updates };
  return products[index];
});

fastify.delete('/api/products/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) return reply.status(404).send({ error: 'Producto no encontrado' });

  products.splice(index, 1);
  return { message: 'Producto eliminado' };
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
