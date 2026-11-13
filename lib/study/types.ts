import type { StudyEvent } from '@/lib/study/logger';
import type { TaskId } from '@/lib/study/tasks';

export type StudyInterface = 'baseline' | 'console';
export type ParticipantRole = 'admin' | 'mentor' | 'student-trader' | 'other';

export type ParticipantInfo = {
  code: string;
  role: ParticipantRole;
  adminDashboardExperience: number;
  ageRange?: string;
  device: string;
};

export type TaskRunRecord = {
  id: string;
  taskId: TaskId;
  interface: StudyInterface;
  targetId: string;
  startedAt: number;
  endedAt: number;
  elapsedMs: number;
  outcome: 'completed' | 'given_up';
  success: boolean;
  errors: number;
  assistance: number;
  answer: string;
  seqScore: number | null;
  observation: string;
  confirmationShown: boolean;
  undoUsed: boolean;
  errorNotes: string[];
};

export type InterfaceResult = {
  tasks: TaskRunRecord[];
  susResponses: number[] | null;
  susScore: number | null;
};

export type StudySession = {
  id: string;
  participant: ParticipantInfo;
  consentAt: string;
  conditionOrder: [StudyInterface, StudyInterface];
  startedAt: string;
  completedAt: string;
  interfaces: Record<StudyInterface, InterfaceResult>;
  preferredInterface: StudyInterface | 'no-preference' | '';
  easiestPart: string;
  hardestPart: string;
  confusingLabels: string;
  suggestions: string;
  limitations: string;
  events: StudyEvent[];
};

export type HeuristicIssue = {
  id: string;
  evaluatorId: string;
  interface: StudyInterface;
  screen: string;
  heuristic: string;
  description: string;
  severity: 0 | 1 | 2 | 3 | 4;
  screenshotDataUrl?: string;
  proposedFix: string;
  status: 'open' | 'in-progress' | 'resolved';
  createdAt: string;
};

export type HeuristicEvaluator = { id: string; name: string; role: string; expertise: string };
export type HeuristicChange = { id: string; issueId: string; modification: string; date: string; reevaluated: boolean };
