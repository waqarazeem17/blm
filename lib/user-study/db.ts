import { prisma, sqlite } from '@/lib/db';
import {
  accountEmailFor,
  normalizeCode,
  type UserParticipant,
  type UserStudySession,
} from '@/lib/user-study/tasks';

let schemaReady = false;

export function ensureUserStudySchema() {
  if (schemaReady) return;
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS user_study_participants (
      id TEXT PRIMARY KEY NOT NULL,
      code TEXT NOT NULL UNIQUE,
      studyYear TEXT,
      experience TEXT,
      accountEmail TEXT NOT NULL,
      consentAt TEXT NOT NULL,
      startedAt TEXT,
      completedAt TEXT,
      withdrawnAt TEXT
    );
    CREATE TABLE IF NOT EXISTS user_study_sessions (
      id TEXT PRIMARY KEY NOT NULL,
      participantId TEXT NOT NULL,
      participantCode TEXT NOT NULL,
      startedAt TEXT NOT NULL,
      completedAt TEXT,
      data TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_study_task_runs (
      id TEXT PRIMARY KEY NOT NULL,
      sessionId TEXT NOT NULL,
      participantCode TEXT NOT NULL,
      taskId TEXT NOT NULL,
      title TEXT,
      startedAt TEXT,
      endedAt TEXT,
      elapsedMs INTEGER,
      outcome TEXT,
      success INTEGER NOT NULL DEFAULT 0,
      errors INTEGER NOT NULL DEFAULT 0,
      assistance INTEGER NOT NULL DEFAULT 0,
      seqScore INTEGER,
      answer TEXT,
      notes TEXT
    );
    CREATE TABLE IF NOT EXISTS user_study_events (
      id TEXT PRIMARY KEY NOT NULL,
      sessionId TEXT NOT NULL,
      participantCode TEXT NOT NULL,
      at TEXT NOT NULL,
      type TEXT NOT NULL,
      taskId TEXT,
      route TEXT,
      detail TEXT
    );
    CREATE TABLE IF NOT EXISTS user_study_sus (
      id TEXT PRIMARY KEY NOT NULL,
      sessionId TEXT NOT NULL,
      participantCode TEXT NOT NULL,
      responses TEXT NOT NULL,
      score REAL NOT NULL,
      createdAt TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS user_study_comments (
      id TEXT PRIMARY KEY NOT NULL,
      sessionId TEXT NOT NULL,
      participantCode TEXT NOT NULL,
      hard TEXT,
      good TEXT,
      change TEXT,
      createdAt TEXT NOT NULL
    );
  `);
  schemaReady = true;
}

export function upsertParticipant(input: {
  code: string;
  studyYear?: string;
  experience?: string;
}): UserParticipant {
  ensureUserStudySchema();
  const code = normalizeCode(input.code);
  const email = accountEmailFor(code);
  const now = new Date().toISOString();
  sqlite
    .prepare(
      `INSERT INTO user_study_participants
       (id, code, studyYear, experience, accountEmail, consentAt, startedAt, completedAt, withdrawnAt)
       VALUES (?, ?, ?, ?, ?, ?, NULL, NULL, NULL)
       ON CONFLICT(code) DO UPDATE SET
         studyYear = excluded.studyYear,
         experience = excluded.experience,
         withdrawnAt = NULL`,
    )
    .run(
      `usp_${code}`,
      code,
      String(input.studyYear ?? ''),
      String(input.experience ?? ''),
      email,
      now,
    );
  return getParticipant(code) as UserParticipant;
}

export function getParticipant(code: string): UserParticipant | null {
  ensureUserStudySchema();
  const row = sqlite
    .prepare(
      `SELECT id, code, studyYear, experience, accountEmail, consentAt, startedAt, completedAt, withdrawnAt
       FROM user_study_participants WHERE code = ?`,
    )
    .get(normalizeCode(code)) as UserParticipant | undefined;
  return row ?? null;
}

export function listParticipants(): UserParticipant[] {
  ensureUserStudySchema();
  return sqlite
    .prepare(
      `SELECT id, code, studyYear, experience, accountEmail, consentAt, startedAt, completedAt, withdrawnAt
       FROM user_study_participants ORDER BY code`,
    )
    .all() as UserParticipant[];
}

export function nextFreeCode(): string {
  ensureUserStudySchema();
  const used = new Set(
    (sqlite.prepare('SELECT code FROM user_study_participants').all() as Array<{ code: string }>).map((row) => row.code),
  );
  for (let index = 1; index <= 99; index += 1) {
    const code = `P${String(index).padStart(2, '0')}`;
    if (!used.has(code)) return code;
  }
  return 'P100';
}

export function saveUserSession(session: UserStudySession) {
  ensureUserStudySchema();
  const code = normalizeCode(session.participant.code);
  const participantId = `usp_${code}`;

  sqlite.exec('BEGIN IMMEDIATE');
  try {
    sqlite
      .prepare(
        'INSERT OR REPLACE INTO user_study_sessions (id, participantId, participantCode, startedAt, completedAt, data) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(session.id, participantId, code, session.startedAt, session.completedAt, JSON.stringify(session));

    sqlite.prepare('DELETE FROM user_study_task_runs WHERE sessionId = ?').run(session.id);
    sqlite.prepare('DELETE FROM user_study_events WHERE sessionId = ?').run(session.id);
    sqlite.prepare('DELETE FROM user_study_sus WHERE sessionId = ?').run(session.id);
    sqlite.prepare('DELETE FROM user_study_comments WHERE sessionId = ?').run(session.id);

    const runStmt = sqlite.prepare(
      `INSERT INTO user_study_task_runs
       (id, sessionId, participantCode, taskId, title, startedAt, endedAt, elapsedMs, outcome, success, errors, assistance, seqScore, answer, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const run of session.tasks) {
      runStmt.run(
        run.id,
        session.id,
        code,
        run.taskId,
        run.title,
        run.startedAt,
        run.endedAt,
        run.elapsedMs,
        run.outcome,
        run.success ? 1 : 0,
        run.errors,
        run.assistance,
        run.seqScore,
        run.answer,
        run.notes,
      );
    }

    const eventStmt = sqlite.prepare(
      'INSERT INTO user_study_events (id, sessionId, participantCode, at, type, taskId, route, detail) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    );
    session.events.forEach((event, index) => {
      eventStmt.run(
        `${session.id}_e${index}`,
        session.id,
        code,
        event.at,
        event.type,
        event.taskId ?? null,
        event.route ?? null,
        event.detail ?? null,
      );
    });

    sqlite
      .prepare(
        'INSERT INTO user_study_sus (id, sessionId, participantCode, responses, score, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      )
      .run(
        `${session.id}_sus`,
        session.id,
        code,
        JSON.stringify(session.susResponses),
        session.susScore,
        session.completedAt,
      );

    sqlite
      .prepare(
        'INSERT INTO user_study_comments (id, sessionId, participantCode, hard, good, change, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
      )
      .run(
        `${session.id}_comments`,
        session.id,
        code,
        session.comments.hard,
        session.comments.good,
        session.comments.change,
        session.completedAt,
      );

    sqlite
      .prepare(
        'UPDATE user_study_participants SET completedAt = ?, startedAt = COALESCE(startedAt, ?) WHERE code = ?',
      )
      .run(session.completedAt, session.startedAt, code);

    sqlite.exec('COMMIT');
  } catch (error) {
    sqlite.exec('ROLLBACK');
    throw error;
  }
}

export function listUserSessions(): UserStudySession[] {
  ensureUserStudySchema();
  const rows = sqlite
    .prepare('SELECT data FROM user_study_sessions ORDER BY completedAt')
    .all() as Array<{ data: string }>;
  return rows.flatMap((row) => {
    try {
      return [JSON.parse(row.data) as UserStudySession];
    } catch {
      return [];
    }
  });
}

export async function withdrawParticipant(code: string) {
  ensureUserStudySchema();
  const normalized = normalizeCode(code);
  const participant = getParticipant(normalized);
  const email = accountEmailFor(normalized);
  const account = await prisma.user.deleteMany({ where: { email } });

  sqlite.prepare('DELETE FROM user_study_task_runs WHERE participantCode = ?').run(normalized);
  sqlite.prepare('DELETE FROM user_study_events WHERE participantCode = ?').run(normalized);
  sqlite.prepare('DELETE FROM user_study_sus WHERE participantCode = ?').run(normalized);
  sqlite.prepare('DELETE FROM user_study_comments WHERE participantCode = ?').run(normalized);
  sqlite.prepare('DELETE FROM user_study_sessions WHERE participantCode = ?').run(normalized);
  sqlite.prepare('DELETE FROM user_study_participants WHERE code = ?').run(normalized);

  return { participant, accountDeleted: account.count };
}
