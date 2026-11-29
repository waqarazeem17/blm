import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { scoreSUS } from '@/lib/study/stats';
import {
  ensureUserStudySchema,
  getParticipant,
  listUserSessions,
  saveUserSession,
  upsertParticipant,
} from '@/lib/user-study/db';
import {
  accountEmailFor,
  normalizeCode,
  type UserStudyEvent,
  type UserStudySession,
  type UserTaskRun,
} from '@/lib/user-study/tasks';

export const runtime = 'nodejs';

const EXPERIENCE = new Set(['none', 'beginner', 'intermediate']);
const EVENT_TYPES = new Set<UserStudyEvent['type']>([
  'task_start',
  'task_end',
  'click',
  'navigate',
  'error',
  'help_request',
  'consent',
  'sus',
  'comments',
  'session_saved',
  'withdraw',
]);

const text = (value: unknown, limit = 500) => String(value ?? '').slice(0, limit);

export async function GET() {
  ensureUserStudySchema();
  return NextResponse.json({ sessions: listUserSessions() });
}

export async function POST(request: Request) {
  let body: { session?: UserStudySession };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const session = body.session;
  const code = normalizeCode(String(session?.participant?.code ?? ''));
  if (!session?.id || !code || !session.startedAt || !session.completedAt) {
    return NextResponse.json({ error: 'Expected a completed user study session.' }, { status: 400 });
  }
  if (!Array.isArray(session.tasks) || session.tasks.length !== 5) {
    return NextResponse.json({ error: 'A session must contain all five task runs.' }, { status: 400 });
  }
  if (!Array.isArray(session.susResponses) || session.susResponses.length !== 10) {
    return NextResponse.json({ error: 'SUS requires ten responses.' }, { status: 400 });
  }

  let susScore: number;
  try {
    susScore = scoreSUS(session.susResponses);
  } catch {
    return NextResponse.json({ error: 'SUS responses must be integers from 1 to 5.' }, { status: 400 });
  }

  if (!getParticipant(code)) {
    upsertParticipant({
      code,
      studyYear: text(session.participant.studyYear, 20),
      experience: EXPERIENCE.has(session.participant.experience) ? session.participant.experience : 'beginner',
    });
  }

  const tasks: UserTaskRun[] = session.tasks.slice(0, 5).map((run, index) => ({
    id: text(run.id, 80) || `${session.id}_t${index}`,
    taskId: run.taskId,
    title: text(run.title, 120),
    startedAt: text(run.startedAt, 40),
    endedAt: text(run.endedAt, 40),
    elapsedMs: Number.isFinite(run.elapsedMs) ? Math.max(0, Math.round(run.elapsedMs)) : 0,
    outcome: run.outcome === 'given_up' ? 'given_up' : 'completed',
    success: Boolean(run.success),
    errors: Math.max(0, Math.round(Number(run.errors) || 0)),
    assistance: Math.max(0, Math.round(Number(run.assistance) || 0)),
    answer: text(run.answer, 1000),
    seqScore: Math.min(7, Math.max(1, Math.round(Number(run.seqScore) || 1))),
    notes: text(run.notes, 1000),
  }));

  const events: UserStudyEvent[] = session.events.slice(0, 5000).map((event) => ({
    at: text(event.at, 40),
    type: EVENT_TYPES.has(event.type) ? event.type : 'click',
    taskId: event.taskId ? text(event.taskId, 10) : undefined,
    route: event.route ? text(event.route, 200) : undefined,
    detail: event.detail ? text(event.detail, 500) : undefined,
  }));

  const safe: UserStudySession = {
    id: text(session.id, 80),
    participant: {
      code,
      studyYear: text(session.participant.studyYear, 20),
      experience: EXPERIENCE.has(session.participant.experience) ? session.participant.experience : 'beginner',
      accountEmail: accountEmailFor(code),
    },
    consentAt: text(session.consentAt, 40),
    startedAt: text(session.startedAt, 40),
    completedAt: text(session.completedAt, 40),
    tasks,
    susResponses: session.susResponses.map((value) => Math.min(5, Math.max(1, Math.round(value)))),
    susScore,
    comments: {
      hard: text(session.comments?.hard, 2000),
      good: text(session.comments?.good, 2000),
      change: text(session.comments?.change, 2000),
    },
    events,
  };

  saveUserSession(safe);

  const exportDirectory = path.join(process.cwd(), 'data-exports', 'user-study');
  mkdirSync(exportDirectory, { recursive: true });
  const exportPath = path.join(exportDirectory, `${code}-session.json`);
  writeFileSync(exportPath, JSON.stringify(safe, null, 2), 'utf8');

  return NextResponse.json({ ok: true, session: safe, exportPath });
}
