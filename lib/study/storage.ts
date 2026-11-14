import type { HeuristicChange, HeuristicEvaluator, HeuristicIssue, StudySession } from '@/lib/study/types';

export const STUDY_DATABASE_LOCATION = 'data/blm.db';
export type HeuristicData = { evaluators: HeuristicEvaluator[]; issues: HeuristicIssue[]; changes: HeuristicChange[] };

async function requestJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', ...init });
  const value = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(value.error ?? `Request failed (${response.status})`);
  return value;
}

export async function readStudySessions(): Promise<StudySession[]> {
  const response = await requestJSON<{ sessions: StudySession[] }>('/api/study/sessions');
  return response.sessions;
}

export async function saveStudySession(session: StudySession): Promise<void> {
  await requestJSON('/api/study/sessions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ session }) });
}

export async function mergeStudySessions(incoming: StudySession[]): Promise<{ sessions: StudySession[]; added: number }> {
  const existing = await readStudySessions();
  const sessionsById = new Map(existing.map((session) => [session.id, session]));
  const previousCount = sessionsById.size;
  incoming.forEach((session) => { if (session?.id && session?.participant?.code) sessionsById.set(session.id, session); });
  const sessions = [...sessionsById.values()];
  await requestJSON('/api/study/sessions', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessions }) });
  return { sessions, added: sessions.length - previousCount };
}

export async function readHeuristicData(): Promise<HeuristicData> {
  return requestJSON<HeuristicData>('/api/study/heuristic');
}

export async function saveHeuristicData(data: HeuristicData): Promise<void> {
  await requestJSON('/api/study/heuristic', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
}
