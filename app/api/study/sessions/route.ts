import { NextResponse } from 'next/server';
import { sqlite } from '@/lib/db';
import type { StudySession } from '@/lib/study/types';

export const runtime = 'nodejs';

export async function GET() {
  const rows = sqlite.prepare('SELECT data FROM study_sessions ORDER BY completedAt').all() as Array<{data:string}>;
  return NextResponse.json({ sessions: rows.flatMap((row) => { try { return [JSON.parse(row.data) as StudySession]; } catch { return []; } }) });
}

export async function POST(request: Request) {
  let body: { session?: StudySession; sessions?: StudySession[] };
  try { body = await request.json() as typeof body; } catch { return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 }); }
  const sessions = body.session ? [body.session] : body.sessions;
  if (!Array.isArray(sessions) || sessions.some((session) => !session?.id || !session?.participant?.code || !session.completedAt || !Array.isArray(session.events))) {
    return NextResponse.json({ error: 'Expected one or more completed study sessions.' }, { status: 400 });
  }
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    const save = sqlite.prepare('INSERT INTO study_sessions (id,participantCode,completedAt,data) VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET participantCode=excluded.participantCode,completedAt=excluded.completedAt,data=excluded.data');
    const saveEvent = sqlite.prepare('INSERT INTO study_events (id,sessionId,eventIndex,timestamp,data) VALUES (?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET timestamp=excluded.timestamp,data=excluded.data');
    for (const session of sessions) {
      save.run(session.id, session.participant.code, session.completedAt, JSON.stringify(session));
      sqlite.prepare('DELETE FROM study_events WHERE sessionId=?').run(session.id);
      session.events.forEach((event, index) => saveEvent.run(`${session.id}:${index}`, session.id, index, event.timestamp, JSON.stringify(event)));
    }
    sqlite.exec('COMMIT');
    return NextResponse.json({ saved: sessions.length });
  } catch (error) {
    sqlite.exec('ROLLBACK');
    console.error('Failed to save study session', error);
    return NextResponse.json({ error: 'Could not save study session.' }, { status: 500 });
  }
}
