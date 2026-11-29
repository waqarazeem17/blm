import { MOCK_TRADES } from '@/lib/mock/trades';
import { SEED_USERS } from '@/lib/mock/users';
import { sqlite } from '@/lib/db';
import { prisma } from '@/lib/db';
import { hashPassword } from '@/lib/auth';

export const LOCAL_ADMIN_EMAIL = 'admin@blacklinematrix.local';
export const LOCAL_ADMIN_PASSWORD = 'LocalAdmin123!';

export async function ensureLocalAdministrator() {
  const email = process.env.BLM_LOCAL_ADMIN_EMAIL ?? LOCAL_ADMIN_EMAIL;
  const password = process.env.BLM_LOCAL_ADMIN_PASSWORD ?? LOCAL_ADMIN_PASSWORD;
  await prisma.user.upsert({
    where: { email },
    create: { email, passwordHash: await hashPassword(password), fullName: 'Local Administrator', role: 'ADMIN' },
    update: {},
  });
}

function replaceMockSeed() {
  sqlite.exec('DELETE FROM admin_users; DELETE FROM admin_trades; DELETE FROM admin_audit_log; DELETE FROM prototype_meta;');
  const addUser = sqlite.prepare('INSERT INTO admin_users (id,ordinal,name,email,role,status,trades,netPnl,joined,avatarInitials,deleted) VALUES (?,?,?,?,?,?,?,?,?,?,0)');
  SEED_USERS.forEach((user, ordinal) => addUser.run(user.id, ordinal, user.name, user.email, user.role, user.status, user.trades, user.netPnl, user.joined, user.avatarInitials));
  const addTrade = sqlite.prepare('INSERT INTO admin_trades (id,userId,symbol,direction,result,netPnl,riskReward,executedAt,entryPrice,exitPrice,lotSize) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
  MOCK_TRADES.forEach((trade) => addTrade.run(trade.id, trade.userId, trade.symbol, trade.direction, trade.result, trade.netPnl, trade.riskReward, trade.executedAt, trade.entryPrice, trade.exitPrice, trade.lotSize));
  sqlite.prepare('INSERT INTO prototype_meta (key,value) VALUES (?,?)').run('healthOverride', 'null');
  sqlite.prepare('INSERT INTO prototype_meta (key,value) VALUES (?,?)').run('studyMode', 'false');
  sqlite.prepare('INSERT INTO prototype_meta (key,value) VALUES (?,?)').run('sidebarCollapsed', 'false');
  sqlite.prepare('INSERT INTO prototype_meta (key,value) VALUES (?,?)').run('reportedExpectancy', '36483.96');
  sqlite.prepare('INSERT INTO prototype_meta (key,value) VALUES (?,?)').run('aiGrade', '"A"');
}

function normalizeStudyTaskUsers() {
  const seedById = new Map(SEED_USERS.map((user) => [user.id, user]));
  const update = sqlite.prepare(`UPDATE admin_users SET name=?,email=?,role=?,status=?,trades=?,netPnl=?,joined=?,avatarInitials=?,deleted=0 WHERE id=?`);
  for (const id of ['u6', 'u7', 'u8', 'u9', 'u11']) {
    const user = seedById.get(id);
    if (user) update.run(user.name, user.email, user.role, user.status, user.trades, user.netPnl, user.joined, user.avatarInitials, id);
  }
  sqlite.prepare('DELETE FROM admin_trades WHERE userId=?').run('u8');
  sqlite.prepare(`INSERT INTO prototype_meta (key,value) VALUES ('healthOverride','null') ON CONFLICT(key) DO UPDATE SET value='null'`).run();
}

export function seedPrototypeData(force = false) {
  const count = Number((sqlite.prepare('SELECT COUNT(*) AS count FROM admin_users').get() as { count: number }).count);
  if (!force && count > 0) {
    sqlite.exec('BEGIN IMMEDIATE');
    try { normalizeStudyTaskUsers(); sqlite.exec('COMMIT'); } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
    return { seeded: false, users: count, trades: MOCK_TRADES.length };
  }
  sqlite.exec('BEGIN IMMEDIATE');
  try { replaceMockSeed(); sqlite.exec('COMMIT'); } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
  return { seeded: true, users: SEED_USERS.length, trades: MOCK_TRADES.length };
}

export function resetLocalDatabase() {
  const tables = ['study_events','study_sessions','heuristic_changes','heuristic_issues','heuristic_evaluators','admin_audit_log','admin_trades','admin_users','prototype_meta','health_checks','PostLike','PostSave','Reply','Post','Trade','Mt5Account','Lesson','User'];
  sqlite.exec('BEGIN IMMEDIATE');
  try { tables.forEach((table) => sqlite.exec(`DELETE FROM "${table}"`)); sqlite.exec('COMMIT'); } catch (error) { sqlite.exec('ROLLBACK'); throw error; }
  return seedPrototypeData(true);
}
