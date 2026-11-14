import { ensureLocalAdministrator, resetLocalDatabase } from '@/lib/admin-db';

void (async () => {
  const result = resetLocalDatabase();
  await ensureLocalAdministrator();
  console.log(`Reset local data and seeded ${result.users} mock users and ${result.trades} trades in data/blm.db.`);
})().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
