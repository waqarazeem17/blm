export type UserTaskId = 'U1' | 'U2' | 'U3' | 'U4' | 'U5';

export type UserParticipant = {
  code: string;
  studyYear: string;
  experience: string;
  accountEmail: string;
  consentAt: string;
  startedAt: string | null;
  completedAt: string | null;
  withdrawnAt: string | null;
};

export type UserStudyState = {
  authenticated: boolean;
  email: string | null;
  fullName: string | null;
  alias: string | null;
  role: string | null;
  tradeCount: number;
  closedTrades: number;
  wins: number;
  losses: number;
  winRate: number;
  netProfit: number;
  gradeScore: number;
  grade: string | null;
  hasAccount: boolean;
};

export type UserTaskRun = {
  id: string;
  taskId: UserTaskId;
  title: string;
  startedAt: string;
  endedAt: string;
  elapsedMs: number;
  outcome: 'completed' | 'given_up';
  success: boolean;
  errors: number;
  assistance: number;
  answer: string;
  seqScore: number;
  notes: string;
};

export type UserStudyEvent = {
  at: string;
  type:
    | 'task_start'
    | 'task_end'
    | 'click'
    | 'navigate'
    | 'error'
    | 'help_request'
    | 'consent'
    | 'sus'
    | 'comments'
    | 'session_saved'
    | 'withdraw';
  taskId?: string;
  route?: string;
  detail?: string;
};

export type UserStudySession = {
  id: string;
  participant: {
    code: string;
    studyYear: string;
    experience: string;
    accountEmail: string;
  };
  consentAt: string;
  startedAt: string;
  completedAt: string;
  tasks: UserTaskRun[];
  susResponses: number[];
  susScore: number;
  comments: {
    hard: string;
    good: string;
    change: string;
  };
  events: UserStudyEvent[];
};

export type UserStudyTask = {
  id: UserTaskId;
  title: string;
  prompt: string;
  hint: string;
  entry: string;
  answerLabel?: string;
  answerPlaceholder?: string;
  success: (state: UserStudyState, answer: string) => boolean;
};

export const EMPTY_USER_STATE: UserStudyState = {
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

export function normalizeCode(input: string) {
  return input.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12);
}

export function accountEmailFor(code: string) {
  return `studyuser_${normalizeCode(code).toLowerCase()}@test.local`;
}

export function accountPasswordFor(code: string) {
  return `Study-${normalizeCode(code)}-2026!`;
}

export function aliasFor(code: string) {
  return `Trader-${normalizeCode(code)}`;
}

function numbersIn(answer: string) {
  return [...answer.replaceAll(',', '.').matchAll(/-?\d+(?:\.\d+)?/g)]
    .map((match) => Number(match[0]))
    .filter((value) => Number.isFinite(value));
}

function gradeLettersIn(answer: string) {
  return [...answer.toUpperCase().matchAll(/\b[A-E]\b/g)].map((match) => match[0]);
}

export function userStudyTasks(code: string): UserStudyTask[] {
  const normalized = normalizeCode(code);
  const email = accountEmailFor(normalized);
  const alias = aliasFor(normalized);

  return [
    {
      id: 'U1',
      title: 'Create an account',
      prompt: `Create a new account from the sign-up page. Use the email ${email} and the password shown in this panel.`,
      hint: 'Participant registers through the normal sign-up form; the runner checks that the account exists and that a session is active.',
      entry: '/register',
      success: (state) => state.authenticated && state.email === email,
    },
    {
      id: 'U2',
      title: 'Log back in',
      prompt: `You are already signed out. Log in again with ${email} and the same password.`,
      hint: 'The runner signs out first, then the participant uses the normal login form. No logout button is needed.',
      entry: '/login',
      success: (state) => state.authenticated && state.email === email,
    },
    {
      id: 'U3',
      title: 'Add a closed trade',
      prompt: 'Open Journal and add a closed trade: symbol EURUSD, direction BUY, entry price 1.0850, exit price 1.0900, lot size 0.10. Save the trade.',
      hint: 'The participant should use New Trade, fill the required fields and click Log Trade.',
      entry: '/trades',
      success: (state) => state.tradeCount >= 1,
    },
    {
      id: 'U4',
      title: 'Read your analytics',
      prompt: 'Open Analytics. Report both: your win rate and your performance grade. The grade appears either as a letter (A, B, C, D or E) or as "Score X/100" — write whichever you see, plus the win rate.',
      hint: 'The win rate must match. The grade counts whether you give the letter (A–E) or the "Score X/100" number.',
      entry: '/analytics',
      answerLabel: 'Win rate and grade (letter or score)',
      answerPlaceholder: 'e.g. 100% and C — or 100% and 55',
      success: (state, answer) => {
        if (!answer.trim()) return false;
        const numbers = numbersIn(answer);
        const rateOk = numbers.some((value) => Math.abs(value - Math.round(state.winRate)) <= 1);
        const scoreOk = numbers.some((value) => Math.abs(value - Math.round(state.gradeScore)) <= 1);
        const gradeOk =
          Boolean(state.grade) &&
          gradeLettersIn(answer).some((letter) => letter === state.grade?.toUpperCase());
        return rateOk && (scoreOk || gradeOk);
      },
    },
    {
      id: 'U5',
      title: 'Update your alias',
      prompt: `Open your profile, choose Edit Identity and set Alias / Nickname to exactly ${alias}. Save the changes.`,
      hint: 'The participant should edit the profile and save the alias shown in the prompt.',
      entry: '/profile',
      success: (state) => (state.alias ?? '').trim().toLowerCase() === alias.toLowerCase(),
    },
  ];
}
