export type HealthStatus = 'healthy' | 'degraded' | 'down';

export type ServiceHealth = {
  name: string;
  status: HealthStatus;
  latencyMs: number;
  lastChecked: string;
};

export type SystemHealth = {
  overall: HealthStatus;
  services: ServiceHealth[];
};

export const DEFAULT_HEALTH: SystemHealth = {
  overall: 'healthy',
  services: [
    {
      name: 'Database',
      status: 'healthy',
      latencyMs: 12,
      lastChecked: new Date().toISOString(),
    },
    {
      name: 'API',
      status: 'healthy',
      latencyMs: 23,
      lastChecked: new Date().toISOString(),
    },
  ],
};

export function getMockHealth(override?: Partial<SystemHealth>): SystemHealth {
  if (!override) return DEFAULT_HEALTH;
  return {
    ...DEFAULT_HEALTH,
    ...override,
    services: override.services ?? DEFAULT_HEALTH.services,
  };
}
