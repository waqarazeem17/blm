'use client';

import AnalyticsView from '@/components/console/AnalyticsView';
import { MOCK_TRADES } from '@/lib/mock/trades';
import { useAdminStore } from '@/lib/store/adminStore';

export default function ConsoleAnalyticsPage() {
  const { state } = useAdminStore();
  const tradeUsers = new Set(MOCK_TRADES.map((trade) => trade.userId));
  const traders = state.users.filter((user) => tradeUsers.has(user.id)).map(({ id, name }) => ({ id, name }));
  return <AnalyticsView trades={MOCK_TRADES} traders={traders}/>;
}
