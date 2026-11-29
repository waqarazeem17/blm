import { prisma, sqlite } from '../lib/db';
import { verifyAggregates } from '../lib/mock/trades';

type CountRow = { count: number };
type TradeRow = { result: string; netPnl: number; riskReward: number };
const users = sqlite.prepare('SELECT COUNT(*) AS count FROM admin_users WHERE deleted=0').get() as CountRow;
const trades = sqlite.prepare('SELECT result,netPnl,riskReward FROM admin_trades ORDER BY rowid').all() as TradeRow[];
const wins = trades.filter((trade) => trade.result === 'WIN');
const losses = trades.filter((trade) => trade.result === 'LOSS');
const open = trades.filter((trade) => trade.result === 'OPEN');
const closed = wins.length + losses.length;
const netPnl = trades.reduce((sum, trade) => sum + (trade.result === 'OPEN' ? 0 : trade.netPnl), 0);
const grossWins = wins.reduce((sum, trade) => sum + trade.netPnl, 0);
const grossLosses = Math.abs(losses.reduce((sum, trade) => sum + trade.netPnl, 0));
const profitFactor = grossWins / grossLosses;
const winRate = wins.length / closed * 100;
const avgRR = trades.reduce((sum, trade) => sum + trade.riskReward, 0) / trades.length;
let equity = 0; let peak = 0; let maxDrawdown = 0;
trades.forEach((trade) => { equity += trade.netPnl; peak = Math.max(peak, equity); maxDrawdown = Math.min(maxDrawdown, equity - peak); });
const meta = sqlite.prepare('SELECT value FROM prototype_meta WHERE key=?').get('reportedExpectancy') as { value: string } | undefined;
const reportedExpectancy = Number(meta?.value ?? NaN);
const targetUsers = sqlite.prepare("SELECT id,name,email,role,status,trades FROM admin_users WHERE id IN ('u6','u7','u8','u9','u11')").all() as Array<{id:string;name:string;email:string;role:string;status:string;trades:number}>;
const targets = new Map(targetUsers.map((user) => [user.id,user]));
const duplicateTradeRows = Number((sqlite.prepare("SELECT COUNT(*) AS count FROM admin_trades WHERE userId='u8'").get() as CountRow).count);
const checks = [
  { name: 'Seeded users in SQLite', expected: 53, actual: users.count, pass: users.count === 53 },
  { name: 'Seeded trades in SQLite', expected: 81, actual: trades.length, pass: trades.length === 81 },
  { name: 'Wins / losses / open', expected: '57 / 22 / 2', actual: `${wins.length} / ${losses.length} / ${open.length}`, pass: wins.length === 57 && losses.length === 22 && open.length === 2 },
  { name: 'Net P&L', expected: 2881655.43, actual: Math.round(netPnl * 100) / 100, pass: Math.abs(netPnl - 2881655.43) < 0.02 },
  { name: 'Profit factor', expected: 4.75, actual: Math.round(profitFactor * 100) / 100, pass: Math.abs(profitFactor - 4.75) < 0.01 },
  { name: 'Win rate', expected: 72.2, actual: Math.round(winRate * 10) / 10, pass: Math.abs(winRate - 72.2) < 0.1 },
  { name: 'Maximum drawdown', expected: -500002.34, actual: Math.round(maxDrawdown * 100) / 100, pass: Math.abs(maxDrawdown + 500002.34) < 0.02 },
  { name: 'Average R:R', expected: 40.49, actual: Math.round(avgRR * 100) / 100, pass: Math.abs(avgRR - 40.49) < 0.05 },
  { name: 'T1 targets start as Traders', expected: 'u6 and u9 are TRADER', actual: `u6=${targets.get('u6')?.role}, u9=${targets.get('u9')?.role}`, pass: targets.get('u6')?.role === 'TRADER' && targets.get('u9')?.role === 'TRADER' },
  { name: 'T2 targets start Active', expected: 'u7 and u11 ACTIVE', actual: `u7=${targets.get('u7')?.status}, u11=${targets.get('u11')?.status}`, pass: targets.get('u7')?.status === 'ACTIVE' && targets.get('u11')?.status === 'ACTIVE' },
  { name: 'T5 duplicate target has no trades', expected: 'two Demo Traders; u8 has zero trades', actual: `Demo Traders=${targetUsers.filter((user) => user.name === 'Demo Trader').length}; u8=${targets.get('u8')?.email}; trade rows=${duplicateTradeRows}`, pass: targetUsers.filter((user) => user.name === 'Demo Trader').length === 2 && targets.get('u8')?.email === 'demo.trader2@blm.trader' && targets.get('u8')?.trades === 0 && duplicateTradeRows === 0 },
  { name: 'Source-reported expectancy target', expected: 36483.96, actual: reportedExpectancy, pass: reportedExpectancy === 36483.96 },
];

for (const check of checks) console.log(`${check.pass ? 'PASS' : 'FAIL'} ${check.name}: expected ${check.expected}, got ${check.actual}`);
for (const check of verifyAggregates().checks) console.log(`${check.pass ? 'PASS' : 'FAIL'} deterministic source ${check.name}: expected ${check.expected}, got ${check.actual}`);
const computedExpectancy = Math.round(netPnl / closed * 100) / 100;
console.log(`NOTE Arithmetic expectancy from the supplied P&L and 79 closed trades is ${computedExpectancy}; the prompt's source display target is ${reportedExpectancy}. The original target is retained as a source label, while calculated analytics use the arithmetic result.`);
if (checks.some((check) => !check.pass) || !verifyAggregates().passed) process.exit(1);

void (async () => {
  try {
    const [appUsers, appTrades, localAdmin] = await Promise.all([
      prisma.user.count(),
      prisma.trade.count(),
      prisma.user.findUnique({ where: { email: process.env.BLM_LOCAL_ADMIN_EMAIL ?? 'admin@blacklinematrix.local' }, select: { role: true } }),
    ]);
    console.log(`PASS Prisma SQLite tables accessible: ${appUsers} registered app users, ${appTrades} app trades.`);
    if (localAdmin?.role !== 'ADMIN') {
      console.error('FAIL local administrator is missing; run npm run db:seed.');
      process.exitCode = 1;
    } else console.log('PASS local administrator available for protected console access.');
  } catch (error) {
    console.error('FAIL Prisma could not read the shared SQLite database.', error);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
    sqlite.close();
  }
})();
