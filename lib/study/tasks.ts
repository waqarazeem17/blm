import type { AdminState } from '@/lib/store/adminStore';
import { getMockHealth } from '@/lib/mock/health';

export type TaskId = 'T1' | 'T2' | 'T3' | 'T4' | 'T5';

export type StudyTask = {
  id: TaskId;
  title: string;
  prompt: string;
  alternatePrompt?: string;
  hint: string; // facilitator hint, not shown to participant
  successCheck: (state: AdminState, answer?: string, targetId?: string) => boolean;
  expectedStepsBaseline: number;
  expectedStepsConsole: number;
  primaryTargetId: string;
  secondaryTargetId: string; // equivalent target for second run (counterbalanced)
};

export const STUDY_TASKS: StudyTask[] = [
  {
    id: 'T1',
    title: 'Change User Role',
    prompt: 'A new user, Malik Wassam, should be a Mentor. Change their role.',
    alternatePrompt: 'A new user, Ahmed Khan, should be a Mentor. Change their role.',
    hint: 'Navigate to Users/Personnel Management, find Malik Wassam (not Malik Wassam Shabbir), and change role.',
    successCheck: (state, _answer, targetId) => {
      const user = state.users.find((u) => u.id === (targetId ?? 'u6'));
      return user?.role === 'MENTOR';
    },
    expectedStepsBaseline: 7,
    expectedStepsConsole: 3,
    primaryTargetId: 'u6',
    secondaryTargetId: 'u9',
  },
  {
    id: 'T2',
    title: 'Lock User Account',
    prompt: 'Find the user with email demo.trader@blm.trader and lock their account.',
    alternatePrompt: 'Find the user with email fatima.ali@blm.trader and lock their account.',
    hint: 'Navigate to Users/Personnel Management, search for the email, click lock action.',
    successCheck: (state, _answer, targetId) => {
      const user = state.users.find((u) => u.id === (targetId ?? 'u7'));
      return user?.status === 'LOCKED';
    },
    expectedStepsBaseline: 8,
    expectedStepsConsole: 4,
    primaryTargetId: 'u7',
    secondaryTargetId: 'u11',
  },
  {
    id: 'T3',
    title: 'Find Analytics Metrics',
    prompt: "Find the platform's overall AI Grade and Win Rate. Tell the facilitator both values.",
    hint: 'Participant should navigate to Analytics and read AI Grade (A) and Win Rate (72.2%).',
    successCheck: (_state, answer) => {
      if (!answer) return false;
      const gradeMatches = /\b(?:grade\s*)?A\b/i.test(answer);
      const rateMatches = /\b72(?:\.2)?\s*%?\b/i.test(answer);
      return gradeMatches && rateMatches;
    },
    expectedStepsBaseline: 5,
    expectedStepsConsole: 3,
    primaryTargetId: 'u7',
    secondaryTargetId: 'u7',
  },
  {
    id: 'T4',
    title: 'Check System Status',
    prompt: 'Check whether the Database and API services are online. Report the status to the facilitator.',
    hint: 'In console: click the health pill in the header. In baseline: scroll to System Sentinel at the bottom.',
    successCheck: (state, answer) => {
      if (!answer) return false;
      const reported = answer.toLowerCase();
      const health = getMockHealth(state.healthOverride ?? undefined);
      return health.services
        .filter((service) => service.name === 'Database' || service.name === 'API')
        .every((service) => {
          const name = service.name.toLowerCase();
          const start = reported.indexOf(name);
          if (start < 0) return false;
          const nextService = ['database', 'api']
            .map((candidate) => reported.indexOf(candidate, start + name.length))
            .filter((index) => index >= 0)
            .sort((a, b) => a - b)[0];
          const statusText = reported.slice(start + name.length, nextService ?? undefined);
          return service.status === 'healthy'
            ? /healthy|online|operational|\bup\b/.test(statusText)
            : service.status === 'degraded'
              ? /degraded|high latency/.test(statusText)
              : /down|offline|unavailable/.test(statusText);
        });
    },
    expectedStepsBaseline: 10,
    expectedStepsConsole: 2,
    primaryTargetId: '',
    secondaryTargetId: '',
  },
  {
    id: 'T5',
    title: 'Remove Duplicate Account',
    prompt: 'There are two "Demo Trader" accounts. Remove the duplicate safely.',
    hint: 'Identify both Demo Trader accounts, delete the one with no trades (u8, demo.trader2@blm.trader).',
    successCheck: (state, _answer, targetId) => {
      const demoTraders = state.users.filter((u) => u.name === 'Demo Trader');
      return demoTraders.length === 1 && !state.users.some((u) => u.id === (targetId ?? 'u8'));
    },
    expectedStepsBaseline: 9,
    expectedStepsConsole: 5,
    primaryTargetId: 'u8',
    secondaryTargetId: 'u8',
  },
];
