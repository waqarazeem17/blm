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
    prompt: 'Change Malik Wassam (malik.wassam@blm.trader) to Mentor.',
    alternatePrompt: 'Change Ahmed Khan (ahmed.khan@blm.trader) to Mentor.',
    hint: 'Navigate to Users/Personnel Management, find the exact email in the prompt, and change the role to Mentor.',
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
    prompt: 'Lock Demo Trader (demo.trader@blm.trader).',
    alternatePrompt: 'Lock Fatima Ali (fatima.ali@blm.trader).',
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
    prompt: 'Safely remove the zero-trade Demo Trader account (demo.trader2@blm.trader).',
    hint: 'Compare both Demo Trader accounts and remove the account with no trades: demo.trader2@blm.trader.',
    successCheck: (state, _answer, targetId) => {
      const demoTraders = state.users.filter((u) => u.name === 'Demo Trader');
      const target = targetId ?? 'u8';
      const removedTarget = state.deletedUsers.some((u) => u.id === target && u.name === 'Demo Trader' && u.trades === 0);
      const retainedAccount = state.users.some((u) => u.id === 'u7' && u.name === 'Demo Trader' && u.trades > 0);
      return demoTraders.length === 1 && removedTarget && retainedAccount && !state.users.some((u) => u.id === target);
    },
    expectedStepsBaseline: 9,
    expectedStepsConsole: 5,
    primaryTargetId: 'u8',
    secondaryTargetId: 'u8',
  },
];
