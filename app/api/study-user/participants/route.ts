import { NextResponse } from 'next/server';
import { SESSION_COOKIE } from '@/lib/auth';
import { getCurrentUser } from '@/lib/session';
import {
  ensureUserStudySchema,
  getParticipant,
  listParticipants,
  nextFreeCode,
  upsertParticipant,
  withdrawParticipant,
} from '@/lib/user-study/db';
import { accountEmailFor, normalizeCode } from '@/lib/user-study/tasks';

export const runtime = 'nodejs';

const CODE_RE = /^[A-Z0-9_-]{2,12}$/;
const EXPERIENCE = new Set(['none', 'beginner', 'intermediate']);

export async function GET() {
  ensureUserStudySchema();
  return NextResponse.json({ participants: listParticipants(), nextCode: nextFreeCode() });
}

export async function POST(request: Request) {
  let body: { code?: string; studyYear?: string; experience?: string; consent?: boolean };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const code = normalizeCode(String(body.code ?? ''));
  if (!CODE_RE.test(code)) {
    return NextResponse.json({ error: 'Participant code must be 2-12 letters or digits.' }, { status: 400 });
  }
  if (body.consent !== true) {
    return NextResponse.json({ error: 'Consent is required before the study starts.' }, { status: 400 });
  }
  const experience = String(body.experience ?? '');
  if (!EXPERIENCE.has(experience)) {
    return NextResponse.json({ error: 'Choose a trading experience level.' }, { status: 400 });
  }
  if (getParticipant(code)) {
    return NextResponse.json(
      { error: `Participant code ${code} is already in use. Use the next free code instead.` },
      { status: 409 },
    );
  }

  const participant = upsertParticipant({
    code,
    studyYear: String(body.studyYear ?? '').slice(0, 20),
    experience,
  });
  return NextResponse.json({ participant });
}

export async function DELETE(request: Request) {
  const code = normalizeCode(new URL(request.url).searchParams.get('code') ?? '');
  if (!CODE_RE.test(code)) {
    return NextResponse.json({ error: 'A valid participant code is required.' }, { status: 400 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Sign in as the participant or as an administrator to withdraw data.' }, { status: 401 });
  }
  const isOwner = user.email === accountEmailFor(code);
  if (!isOwner && user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'You can only withdraw your own participation.' }, { status: 403 });
  }

  const result = await withdrawParticipant(code);
  if (!result.participant) {
    return NextResponse.json({ error: 'Participant not found.' }, { status: 404 });
  }

  const response = NextResponse.json({ ok: true, accountDeleted: result.accountDeleted });
  if (isOwner) response.cookies.delete(SESSION_COOKIE);
  return response;
}
