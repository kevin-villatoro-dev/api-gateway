import { Server, CheckCircle, XCircle } from 'lucide-react';
import { useState, useEffect } from 'react';

interface Service {
  name: string;
  status: 'up' | 'down' | 'checking';
}

const SERVICES = [
  { name: 'users', port: 3001 },
  { name: 'products', port: 3002 },
  { name: 'orders', port: 3003 },
];

export function ServiceStatus() {
  const [services, setServices] = useState<Service[]>(
    SERVICES.map((s) => ({ name: s.name, status: 'checking' as const }))
  );

  useEffect(() => {
    const checkHealth = async () => {
      const results = await Promise.all(
        SERVICES.map(async (service) => {
          try {
            const res = await fetch(`/api/${service.name}/health`);
            return { name: service.name, status: res.ok ? 'up' as const : 'down' as const };
          } catch {
            return { name: service.name, status: 'down' as const };
          }
        })
      );
      setServices(results);
    };

    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Server className="w-5 h-5" />
        Estado de Servicios
      </h3>
      <div className="space-y-3">
        {services.map((service) => (
          <div key={service.name} className="flex items-center justify-between p-3 bg-[var(--color-background)] rounded-lg">
            <div className="flex items-center gap-3">
              <div className={`w-2 h-2 rounded-full ${
                service.status === 'up' ? 'bg-green-500' :
                service.status === 'down' ? 'bg-red-500' : 'bg-yellow-500 animate-pulse'
              }`} />
              <span className="capitalize">{service.name}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-[var(--color-text-muted)]">
              {service.status === 'up' ? (
                <CheckCircle className="w-4 h-4 text-green-500" />
              ) : (
                <XCircle className="w-4 h-4 text-red-500" />
              )}
              <span>{service.status === 'up' ? 'Saludable' : service.status === 'checking' ? 'Verificando...' : 'Caído'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
