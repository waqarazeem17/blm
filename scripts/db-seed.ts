import { ensureLocalAdministrator, seedPrototypeData } from '@/lib/admin-db';

void (async () => {
  const result = seedPrototypeData();
  await ensureLocalAdministrator();
  console.log(result.seeded ? `Seeded ${result.users} mock users and ${result.trades} trades into data/blm.db.` : `Seed already present (${result.users} mock users); local administrator is ready.`);
})().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
