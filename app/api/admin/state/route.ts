import { NextResponse } from 'next/server';
import { sqlite } from '@/lib/db';
import type { AdminState } from '@/lib/store/adminStore';
import type { AdminUser } from '@/lib/mock/users';

export const runtime = 'nodejs';

function metaValue<T>(key: string, fallback: T): T {
  const row = sqlite.prepare('SELECT value FROM prototype_meta WHERE key = ?').get(key) as { value: string } | undefined;
  if (!row) return fallback;
  try { return JSON.parse(row.value) as T; } catch { return fallback; }
}

function publicUser(row: AdminUser & { ordinal: number; deleted: number }): AdminUser {
  return {
    id: row.id, name: row.name, email: row.email, role: row.role, status: row.status,
    trades: row.trades, netPnl: row.netPnl, joined: row.joined, avatarInitials: row.avatarInitials,
  };
}

export async function GET() {
  const rows = sqlite.prepare('SELECT * FROM admin_users ORDER BY ordinal').all() as Array<AdminUser & { ordinal: number; deleted: number }>;
  const auditLog = sqlite.prepare('SELECT id,userId,action,detail,at FROM admin_audit_log ORDER BY at').all();
  const state: AdminState = {
    users: rows.filter((row) => !row.deleted).map(publicUser),
    deletedUsers: rows.filter((row) => row.deleted).map(publicUser),
    auditLog: auditLog as AdminState['auditLog'],
    healthOverride: metaValue('healthOverride', null),
    studyMode: metaValue('studyMode', false),
    sidebarCollapsed: metaValue('sidebarCollapsed', false),
  };
  return NextResponse.json({ state });
}

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 }); }
  if (!body || typeof body !== 'object' || !('users' in body) || !Array.isArray(body.users) || !('deletedUsers' in body) || !Array.isArray(body.deletedUsers)) {
    return NextResponse.json({ error: 'Expected a valid admin state.' }, { status: 400 });
  }
  const state = body as AdminState;
  const previous = new Map((sqlite.prepare('SELECT id,ordinal FROM admin_users').all() as Array<{id:string;ordinal:number}>).map((row) => [row.id,row.ordinal]));
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    sqlite.exec('UPDATE admin_users SET deleted = 1');
    const upsert = sqlite.prepare(`INSERT INTO admin_users (id,ordinal,name,email,role,status,trades,netPnl,joined,avatarInitials,deleted)
      VALUES (?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET ordinal=excluded.ordinal,name=excluded.name,email=excluded.email,
      role=excluded.role,status=excluded.status,trades=excluded.trades,netPnl=excluded.netPnl,joined=excluded.joined,avatarInitials=excluded.avatarInitials,deleted=excluded.deleted`);
    state.users.forEach((user, index) => upsert.run(user.id, previous.get(user.id) ?? index, user.name, user.email, user.role, user.status, user.trades, user.netPnl, user.joined, user.avatarInitials, 0));
    state.deletedUsers.forEach((user, index) => upsert.run(user.id, previous.get(user.id) ?? state.users.length + index, user.name, user.email, user.role, user.status, user.trades, user.netPnl, user.joined, user.avatarInitials, 1));
    sqlite.exec('DELETE FROM admin_audit_log');
    const addAudit = sqlite.prepare('INSERT INTO admin_audit_log (id,userId,action,detail,at) VALUES (?,?,?,?,?)');
    for (const entry of state.auditLog ?? []) addAudit.run(entry.id, entry.userId, entry.action, entry.detail, entry.at);
    const saveMeta = sqlite.prepare('INSERT INTO prototype_meta (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value');
    saveMeta.run('healthOverride', JSON.stringify(state.healthOverride ?? null));
    saveMeta.run('studyMode', JSON.stringify(Boolean(state.studyMode)));
    saveMeta.run('sidebarCollapsed', JSON.stringify(Boolean(state.sidebarCollapsed)));
    sqlite.exec('COMMIT');
    return NextResponse.json({ ok: true });
  } catch (error) {
    sqlite.exec('ROLLBACK');
    console.error('Failed to persist prototype state', error);
    return NextResponse.json({ error: 'Could not save prototype state.' }, { status: 500 });
  }
}
