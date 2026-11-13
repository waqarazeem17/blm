import type { HeuristicChange, HeuristicEvaluator, HeuristicIssue, StudySession } from '@/lib/study/types';

export const STUDY_SESSIONS_KEY = 'blm_study_sessions';
export const HEURISTIC_ISSUES_KEY = 'blm_heuristic_issues';
export const HEURISTIC_EVALUATORS_KEY = 'blm_heuristic_evaluators';
export const HEURISTIC_CHANGES_KEY = 'blm_heuristic_changes';

function readArray<T>(key: string): T[] {
  if (typeof window === 'undefined') return [];
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(value) ? value as T[] : [];
  } catch {
    return [];
  }
}

export const readStudySessions = () => readArray<StudySession>(STUDY_SESSIONS_KEY);
export const readHeuristicIssues = () => readArray<HeuristicIssue>(HEURISTIC_ISSUES_KEY);
export const readHeuristicEvaluators = () => readArray<HeuristicEvaluator>(HEURISTIC_EVALUATORS_KEY);
export const readHeuristicChanges = () => readArray<HeuristicChange>(HEURISTIC_CHANGES_KEY);

export function saveStudySession(session: StudySession) {
  const sessions = readStudySessions().filter((item) => item.id !== session.id);
  sessions.push(session);
  localStorage.setItem(STUDY_SESSIONS_KEY, JSON.stringify(sessions));
}

export function mergeStudySessions(incoming: StudySession[]): { sessions: StudySession[]; added: number } {
  const current = readStudySessions();
  const byId = new Map(current.map((session) => [session.id, session]));
  const before = byId.size;
  incoming.forEach((session) => { if (session?.id && session?.participant?.code) byId.set(session.id, session); });
  const sessions = [...byId.values()];
  localStorage.setItem(STUDY_SESSIONS_KEY, JSON.stringify(sessions));
  return { sessions, added: sessions.length - before };
}
