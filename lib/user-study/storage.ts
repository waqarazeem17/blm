import type {
  UserParticipant,
  UserStudySession,
  UserStudyState,
} from '@/lib/user-study/tasks';

async function requestJSON<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { cache: 'no-store', ...init });
  const value = (await response.json()) as T & { error?: string };
  if (!response.ok) throw new Error(value.error ?? `Request failed (${response.status})`);
  return value;
}

export async function readUserParticipantDirectory(): Promise<{
  participants: UserParticipant[];
  nextCode: string;
}> {
  return requestJSON<{ participants: UserParticipant[]; nextCode: string }>('/api/study-user/participants');
}

export async function readUserParticipants(): Promise<UserParticipant[]> {
  return (await readUserParticipantDirectory()).participants;
}

export async function createUserParticipant(input: {
  code: string;
  studyYear: string;
  experience: string;
}): Promise<UserParticipant> {
  const response = await requestJSON<{ participant: UserParticipant }>('/api/study-user/participants', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ...input, consent: true }),
  });
  return response.participant;
}

export async function withdrawUserParticipant(code: string) {
  return requestJSON<{ ok: boolean; accountDeleted: number }>(
    `/api/study-user/participants?code=${encodeURIComponent(code)}`,
    { method: 'DELETE' },
  );
}

export async function readUserStudyState(code: string): Promise<UserStudyState> {
  const response = await requestJSON<{ state: UserStudyState }>(
    `/api/study-user/state?code=${encodeURIComponent(code)}`,
  );
  return response.state;
}

export async function readUserSessions(): Promise<UserStudySession[]> {
  const response = await requestJSON<{ sessions: UserStudySession[] }>('/api/study-user/sessions');
  return response.sessions;
}

export async function saveUserSession(session: UserStudySession) {
  await requestJSON('/api/study-user/sessions', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ session }),
  });
}
