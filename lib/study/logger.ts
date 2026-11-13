'use client';

export type StudyEventType =
  | 'task_start'
  | 'task_end'
  | 'click'
  | 'navigate'
  | 'error'
  | 'help_request'
  | 'confirm_dialog_shown'
  | 'undo_used'
  | 'search_used'
  | 'palette_used'
  | 'manual_error';

export type StudyEvent = {
  type: StudyEventType;
  timestamp: number;
  taskId?: string;
  interface?: 'baseline' | 'console';
  targetId?: string;
  target?: string;
  route?: string;
  detail?: string;
};

export type StudyContext = { taskId?: string; interface?: 'baseline' | 'console'; targetId?: string };

const EVENTS_KEY = 'blm_study_events';
const MODE_KEY = 'blm_study_mode';
const CONTEXT_KEY = 'blm_study_context';

export const StudyLogger = {
  isStudyMode(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(MODE_KEY) === 'true';
  },
  enableStudyMode(): void {
    if (typeof window !== 'undefined') localStorage.setItem(MODE_KEY, 'true');
  },
  disableStudyMode(): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(MODE_KEY, 'false');
      localStorage.removeItem(CONTEXT_KEY);
    }
  },
  setContext(context: StudyContext): void {
    if (typeof window !== 'undefined') localStorage.setItem(CONTEXT_KEY, JSON.stringify(context));
  },
  getContext(): StudyContext {
    if (typeof window === 'undefined') return {};
    try { return JSON.parse(localStorage.getItem(CONTEXT_KEY) ?? '{}') as StudyContext; } catch { return {}; }
  },
  log(event: Omit<StudyEvent, 'timestamp'>): void {
    if (!this.isStudyMode()) return;
    const events = this.getEvents();
    const context = this.getContext();
    events.push({ ...context, ...event, timestamp: Date.now() });
    try {
      localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
    } catch {
      /* quota */
    }
  },
  getEvents(): StudyEvent[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(EVENTS_KEY);
      return raw ? (JSON.parse(raw) as StudyEvent[]) : [];
    } catch {
      return [];
    }
  },
  clearEvents(): void {
    if (typeof window !== 'undefined') localStorage.removeItem(EVENTS_KEY);
  },
};
