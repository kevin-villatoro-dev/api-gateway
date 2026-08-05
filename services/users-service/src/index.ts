import Fastify from 'fastify';

const fastify = Fastify({ logger: true });

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

const users: User[] = [
  { id: '1', name: 'John Doe', email: 'john@example.com', role: 'admin' },
  { id: '2', name: 'Jane Smith', email: 'jane@example.com', role: 'user' },
  { id: '3', name: 'Bob Johnson', email: 'bob@example.com', role: 'user' },
];

fastify.get('/health', async () => ({ status: 'healthy', service: 'users' }));

fastify.get('/api/users', async () => users);

fastify.get('/api/users/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const user = users.find((u) => u.id === id);
  if (!user) return reply.status(404).send({ error: 'User not found' });
  return user;
});

fastify.post('/api/users', async (request, reply) => {
  const { name, email, role } = request.body as Omit<User, 'id'>;
  const newUser: User = {
    id: String(users.length + 1),
    name,
    email,
    role: role || 'user',
  };
  users.push(newUser);
  return reply.status(201).send(newUser);
});

fastify.put('/api/users/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return reply.status(404).send({ error: 'User not found' });

  const updates = request.body as Partial<User>;
  users[index] = { ...users[index], ...updates };
  return users[index];
});

fastify.delete('/api/users/:id', async (request, reply) => {
  const { id } = request.params as { id: string };
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return reply.status(404).send({ error: 'User not found' });

  users.splice(index, 1);
  return { message: 'User deleted' };
});

const PORT = parseInt(process.env.USERS_PORT || '3001');
const HOST = process.env.HOST || '0.0.0.0';

fastify.listen({ port: PORT, host: HOST }, (err) => {
  if (err) {
    fastify.log.error(err);
    process.exit(1);
  }
  console.log(`👤 Users Service running on http://${HOST}:${PORT}`);
});
