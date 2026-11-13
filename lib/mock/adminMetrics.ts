import { METRICS, type MetricKey } from '@/lib/mock/metrics';
import type { AdminUser } from '@/lib/mock/users';
import { MOCK_TRADES } from '@/lib/mock/trades';

export type ConsoleMetric = { key: MetricKey; label: string; legacy: string | null; description: string; value: string; href: string };

export function getConsoleMetrics(users: AdminUser[]): ConsoleMetric[] {
  const values: Record<Extract<MetricKey, 'totalUsers' | 'totalTrades' | 'forumThreads' | 'pendingReviews'>, string> = {
    totalUsers: String(users.length),
    totalTrades: String(MOCK_TRADES.length),
    forumThreads: '0',
    pendingReviews: String(users.filter((user) => user.status === 'PENDING').length),
  };
  const destinations = {
    totalUsers: '/console/users',
    totalTrades: '/console/analytics',
    forumThreads: '/console/forum',
    pendingReviews: '/console/users?status=PENDING',
  } as const;

  return (Object.keys(values) as Array<keyof typeof values>).map((key) => ({
    key,
    label: METRICS[key].label,
    legacy: METRICS[key].legacy,
    description: `${METRICS[key].description} Time window: ${METRICS[key].timeWindow ?? 'All time'}.`,
    value: values[key],
    href: destinations[key],
  }));
}
