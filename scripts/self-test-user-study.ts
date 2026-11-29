import { existsSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import {
  accountEmailFor,
  accountPasswordFor,
  userStudyTasks,
  type UserStudyState,
} from '../lib/user-study/tasks';

const BASE = process.env.BLM_BASE_URL ?? 'http://localhost:3000';
const code = 'TEST';
const email = accountEmailFor(code);
const password = accountPasswordFor(code);
let cookie = '';
let failures = 0;

function check(name: string, condition: boolean) {
  console.log(`${condition ? 'PASS' : 'FAIL'} ${name}`);
  if (!condition) failures += 1;
}

async function call(pathname: string, init: RequestInit = {}) {
  const headers = { ...(init.headers as Record<string, string> | undefined) };
  if (cookie) headers.cookie = cookie;
  const response = await fetch(BASE + pathname, { ...init, headers, redirect: 'manual' });
  const setCookie = response.headers.get('set-cookie');
  if (setCookie) cookie = setCookie.split(';')[0];
  let body: any = null;
  try {
    body = await response.json();
  } catch {
    body = null;
  }
  return { status: response.status, body };
}

async function main() {
const tasks = userStudyTasks(code);
const task = (id: string) => tasks.find((item) => item.id === id)!;
const state = async () => (await call(`/api/study-user/state?code=${code}`)).body.state as UserStudyState;

const emptyState: UserStudyState = {
  authenticated: false,
  email: null,
  fullName: null,
  alias: null,
  role: null,
  tradeCount: 0,
  closedTrades: 0,
  wins: 0,
  losses: 0,
  winRate: 0,
  netProfit: 0,
  gradeScore: 0,
  grade: null,
  hasAccount: false,
};

check('U1 fails before sign-up', task('U1').success(emptyState, '') === false);
check('U3 fails with no trades', task('U3').success(emptyState, '') === false);
check('U4 fails with empty answer', task('U4').success(emptyState, '') === false);
check('U4 fails with wrong answer', task('U4').success(emptyState, '50% and 99') === false);
check('U5 fails without alias', task('U5').success(emptyState, '') === false);

let response = await call('/api/study-user/participants', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ code, studyYear: '3', experience: 'beginner', consent: true }),
});
check('consent + participant TEST created', response.status === 200 && response.body.participant.code === code);

response = await call('/api/study-user/participants', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ code, studyYear: '3', experience: 'beginner', consent: true }),
});
check('reusing code TEST is blocked', response.status === 409);

response = await call('/api/study-user/participants');
check('next free code skips TEST', response.body.nextCode !== 'TEST' && /^P\d+$/.test(response.body.nextCode));

response = await call('/api/auth/register', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ name: 'Study TEST', email, password }),
});
check('sign-up works', response.status === 200);

let current = await state();
check('U1 success after sign-up', task('U1').success(current, '') === true);

response = await call('/api/auth/logout', { method: 'POST' });
check('logout works', response.status === 200);
current = await state();
check('U2 fails while logged out', task('U2').success(current, '') === false && current.authenticated === false);

response = await call('/api/auth/login', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email, password }),
});
check('login works', response.status === 200);
current = await state();
check('U2 success after login', task('U2').success(current, '') === true);
check('U3 still fails before trade', task('U3').success(current, '') === false);

response = await call('/api/trades', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({
    symbol: 'EURUSD',
    direction: 'BUY',
    entryPrice: 1.085,
    exitPrice: 1.09,
    netPnl: 0.46,
    lotSize: 0.1,
  }),
});
check('add trade works', response.status === 200);

current = await state();
check('U3 success after trade', task('U3').success(current, '') === true);
const rate = Math.round(current.winRate);
const scoreAnswer = `${rate}% and ${Math.round(current.gradeScore)}`;
const gradeLetter = current.grade ?? '';
const letterAnswer = `${rate}% and ${gradeLetter}`;
const wrongLetter = ['A', 'B', 'C', 'D', 'E'].find((letter) => letter !== gradeLetter) ?? 'E';
check(
  'U4 fails with wrong score',
  task('U4').success(current, `${rate}% and ${Math.round(current.gradeScore) + 10}`) === false,
);
check('U4 success with grade score', task('U4').success(current, scoreAnswer) === true);
check('U4 success with grade letter', Boolean(gradeLetter) && task('U4').success(current, letterAnswer) === true);
check('U4 fails with wrong grade letter', task('U4').success(current, `${rate}% and ${wrongLetter}`) === false);
const analyticsAnswer = letterAnswer;

response = await call('/api/profile', {
  method: 'PATCH',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ fullName: 'Study TEST', alias: 'Trader-TEST', timezone: 'UTC' }),
});
check('profile alias saved', response.status === 200 && response.body.user.alias === 'Trader-TEST');

current = await state();
check('U5 fails with wrong alias', task('U5').success({ ...current, alias: 'Wrong-Alias' }, '') === false);
check('U5 success with correct alias', task('U5').success(current, '') === true);

const now = Date.now();
const session = {
  id: `uss_TEST_${now}`,
  participant: { code, studyYear: '3', experience: 'beginner', accountEmail: email },
  consentAt: new Date(now - 120000).toISOString(),
  startedAt: new Date(now - 120000).toISOString(),
  completedAt: new Date(now).toISOString(),
  tasks: ['U1', 'U2', 'U3', 'U4', 'U5'].map((id, index) => ({
    id: `usr_TEST_${id}_${now + index}`,
    taskId: id,
    title: task(id).title,
    startedAt: new Date(now - 110000 + index * 10000).toISOString(),
    endedAt: new Date(now - 100000 + index * 10000).toISOString(),
    elapsedMs: 10000,
    outcome: 'completed',
    success: true,
    errors: 0,
    assistance: 0,
    answer: id === 'U4' ? analyticsAnswer : '',
    seqScore: 6,
    notes: '',
  })),
  susResponses: [4, 2, 4, 2, 4, 2, 4, 2, 4, 2],
  susScore: 75,
  comments: { hard: 'No hard part.', good: 'Trade form was clear.', change: 'More chart labels.' },
  events: [
    { at: new Date(now - 120000).toISOString(), type: 'task_start', taskId: 'U1' },
    { at: new Date(now - 100000).toISOString(), type: 'task_end', taskId: 'U5', detail: 'success' },
  ],
};

response = await call('/api/study-user/sessions', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ session }),
});
check('session saved with SUS 75', response.status === 200 && response.body.session.susScore === 75);

const exportFile = path.resolve('data-exports', 'user-study', `${code}-session.json`);
check('auto-saved session file exists', existsSync(exportFile));

response = await call('/api/study-user/sessions');
const testSession = response.body.sessions.find((item: { participant: { code: string } }) => item.participant.code === code);
check('TEST session stored with 5 tasks', Boolean(testSession) && testSession.tasks.length === 5);

response = await call(`/api/study-user/participants?code=${code}`, { method: 'DELETE' });
check('withdraw deletes test account and data', response.status === 200 && response.body.accountDeleted === 1);

response = await call('/api/study-user/participants');
check('TEST participant removed', !response.body.participants.some((item: { code: string }) => item.code === 'TEST'));
response = await call('/api/study-user/sessions');
check('TEST session removed', !response.body.sessions.some((item: { participant: { code: string } }) => item.participant.code === 'TEST'));
response = await call('/api/study-user/state?code=' + code);
check('test account is gone', response.body.state.hasAccount === false);

response = await call('/api/auth/login', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email, password }),
});
check('deleted account cannot log in', response.status === 401);

if (existsSync(exportFile)) unlinkSync(exportFile);

console.log(failures === 0 ? 'SELF-TEST PASSED' : `SELF-TEST FAILED (${failures})`);
process.exitCode = failures === 0 ? 0 : 1;
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
