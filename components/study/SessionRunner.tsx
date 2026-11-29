'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, Download, ExternalLink, Timer, XCircle } from 'lucide-react';
import { useAdminStore } from '@/lib/store/adminStore';
import { getMockHealth, type HealthStatus } from '@/lib/mock/health';
import { STUDY_TASKS, type TaskId } from '@/lib/study/tasks';
import { StudyLogger } from '@/lib/study/logger';
import { saveStudySession } from '@/lib/study/storage';
import { scoreSUS } from '@/lib/study/stats';
import type { ParticipantInfo, StudyInterface, StudySession, TaskRunRecord } from '@/lib/study/types';

type Stage = 'consent' | 'participant' | 'condition' | 'task' | 'seq' | 'sus' | 'interface-ready' | 'interview' | 'done';
const interfaces: StudyInterface[] = ['baseline', 'console'];
const susItems = [
  'I think that I would like to use this system frequently.',
  'I found the system unnecessarily complex.',
  'I thought the system was easy to use.',
  'I think that I would need the support of a technical person to use this system.',
  'I found the various functions in this system were well integrated.',
  'I thought there was too much inconsistency in this system.',
  'I would imagine that most people would learn to use this system very quickly.',
  'I found the system very cumbersome to use.',
  'I felt very confident using the system.',
  'I needed to learn a lot of things before I could get going with this system.',
];
const interfaceName = (value: StudyInterface) => value === 'baseline' ? 'Baseline' : 'Console';

function download(name: string, content: string, type: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}

function escapeCsv(value: unknown) {
  return `"${String(value ?? '').replaceAll('"', '""')}"`;
}

async function readCurrentAdminState(fallback: ReturnType<typeof useAdminStore>['state']) {
  try {
    const response = await fetch('/api/admin/state', { cache: 'no-store' });
    if (!response.ok) return fallback;
    return (await response.json() as { state: typeof fallback }).state;
  } catch {
    return fallback;
  }
}

export default function SessionRunner({ consentText, previewStage }: { consentText: string; previewStage?: 'sus' | 'interview' }) {
  const router = useRouter();
  const store = useAdminStore();
  const { dispatch } = store;
  const [stage, setStage] = useState<Stage>(previewStage ?? 'consent');
  const [previewOnly] = useState(Boolean(previewStage));
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [consentAt, setConsentAt] = useState('');
  const [participant, setParticipant] = useState<ParticipantInfo>({ code: 'P01', role: 'other', adminDashboardExperience: 3, device: '' });
  const [participantError, setParticipantError] = useState('');
  const [orderOverride, setOrderOverride] = useState<'auto' | StudyInterface>('auto');
  const [conditionOrder, setConditionOrder] = useState<[StudyInterface, StudyInterface]>(['baseline', 'console']);
  const [interfaceIndex, setInterfaceIndex] = useState(0);
  const [taskIndex, setTaskIndex] = useState(0);
  const [draft, setDraft] = useState<StudySession | null>(null);
  const [runStartedAt, setRunStartedAt] = useState<number | null>(null);
  const [eventStartIndex, setEventStartIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [showTimer, setShowTimer] = useState(false);
  const [assistance, setAssistance] = useState(0);
  const [helpHint, setHelpHint] = useState('');
  const [answerFields, setAnswerFields] = useState({ grade: '', winRate: '', database: '', api: '' });
  const [seq, setSeq] = useState(4);
  const [observation, setObservation] = useState('');
  const [sus, setSus] = useState<number[]>(Array(10).fill(0));
  const [interview, setInterview] = useState({ preference: '' as StudyInterface | 'no-preference' | '', easiest: '', hardest: '', labels: '', suggestions: '', limitations: '' });

  const [savedSession, setSavedSession] = useState<StudySession | null>(null);
  const [taskResetting, setTaskResetting] = useState(false);
  const [taskResetError, setTaskResetError] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const currentInterface = conditionOrder[interfaceIndex];
  const currentTask = STUDY_TASKS[taskIndex];
  const targetId = currentTask ? (currentInterface === 'baseline' ? currentTask.primaryTargetId : currentTask.secondaryTargetId) : '';
  const taskPrompt = currentTask && targetId !== currentTask.primaryTargetId ? currentTask.alternatePrompt ?? currentTask.prompt : currentTask?.prompt ?? '';
  const currentHealth = getMockHealth(store.state.healthOverride ?? undefined);
  const orderedStatuses = useMemo(() => currentHealth.services.filter((service) => service.name === 'Database' || service.name === 'API'), [currentHealth.services]);

  useEffect(() => {
    if (!runStartedAt) return;
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - runStartedAt) / 1000)), 250);
    return () => clearInterval(timer);
  }, [runStartedAt]);

  useEffect(() => {
    if (!runStartedAt) return;
    const frame = iframeRef.current;
    let lastRoute = '';
    const attach = () => {
      try {
        const childWindow = frame?.contentWindow;
        const document = frame?.contentDocument;
        if (!childWindow || !document) return;
        const route = childWindow.location.pathname;
        if (lastRoute && route !== lastRoute) {
          StudyLogger.log({ type: 'navigate', route, detail: `${lastRoute} -> ${route}` });
          const expectedPath = currentTask?.id === 'T3' ? 'analytics' : currentTask?.id === 'T4' ? (currentInterface === 'baseline' ? 'dashboard' : '') : (currentInterface === 'baseline' ? 'admin' : 'users');
          if (expectedPath && !route.endsWith('/dashboard') && !route.includes(expectedPath)) StudyLogger.log({ type: 'error', target: route, detail: `Off-task navigation; expected the ${expectedPath} page.`, route });
        }
        lastRoute = route;
        const onClick = (event: MouseEvent) => {
          const target = event.target as HTMLElement | null;
          const control = target?.closest<HTMLElement>('button, a, input, select, [role="button"]');
          if (!control) return;
          const userRow = control.closest<HTMLElement>('[data-study-user-id]');
          const clickedUserId = userRow?.dataset.studyUserId;
          if (userRow && clickedUserId !== targetId && ['T1', 'T2', 'T5'].includes(currentTask?.id ?? '')) {
            StudyLogger.log({ type: 'error', target: clickedUserId, detail: `Incorrect account action; expected target ${targetId}.`, route: childWindow.location.pathname });
          }
          const label = control.dataset.studyTarget || control.getAttribute('aria-label') || control.innerText?.trim() || control.tagName.toLowerCase();
          StudyLogger.log({ type: 'click', target: label.slice(0, 120), route: childWindow.location.pathname });
        };
        document.addEventListener('click', onClick, true);
        return () => document.removeEventListener('click', onClick, true);
      } catch { /* A cross-origin frame is not expected, but do not break a session if blocked. */ }
    };
    let detach = attach();
    const onLoad = () => { detach?.(); detach = attach(); };
    frame?.addEventListener('load', onLoad);
    const routeTimer = setInterval(() => {
      try {
        const route = frame?.contentWindow?.location.pathname ?? '';
        if (lastRoute && route && route !== lastRoute) {
          StudyLogger.log({ type: 'navigate', route, detail: `${lastRoute} -> ${route}` });
          const expectedPath = currentTask?.id === 'T3' ? 'analytics' : currentTask?.id === 'T4' ? (currentInterface === 'baseline' ? 'dashboard' : '') : (currentInterface === 'baseline' ? 'admin' : 'users');
          if (expectedPath && !route.endsWith('/dashboard') && !route.includes(expectedPath)) StudyLogger.log({ type: 'error', target: route, detail: `Off-task navigation; expected the ${expectedPath} page.`, route });
        }
        if (route) lastRoute = route;
      } catch { /* Ignore temporary navigation access errors. */ }
    }, 350);
    return () => { detach?.(); frame?.removeEventListener('load', onLoad); clearInterval(routeTimer); };
  }, [currentInterface, currentTask?.id, runStartedAt, targetId]);

  useEffect(() => {
    if (!runStartedAt) return;
    const onKey = (event: KeyboardEvent) => {
      if (!(event.altKey && event.key.toLowerCase() === 'e')) return;
      const target = event.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      event.preventDefault();
      const note = window.prompt('Facilitator: describe the observed error.');
      if (note?.trim()) StudyLogger.log({ type: 'manual_error', target: currentTask?.id, detail: note.trim() });
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [currentTask?.id, runStartedAt]);

  const updateDraftInterface = (iface: StudyInterface, updater: (result: StudySession['interfaces'][StudyInterface]) => StudySession['interfaces'][StudyInterface]) => {
    setDraft((current) => current ? { ...current, interfaces: { ...current.interfaces, [iface]: updater(current.interfaces[iface]) } } : current);
  };

  const acceptConsent = () => {
    if (!consentAccepted) return;
    setConsentAt(new Date().toISOString());
    setStage('participant');
  };

  const submitParticipant = () => {
    const code = participant.code.trim().toUpperCase();
    if (!/^P\d{2,}$/.test(code)) { setParticipantError('Use an anonymous code such as P01.'); return; }
    if (!participant.device.trim()) { setParticipantError('Enter the device and monitor used for this session.'); return; }
    setParticipant({ ...participant, code });
    setParticipantError('');
    const number = Number(code.replace(/\D/g, '')) || 1;
    const assigned: [StudyInterface, StudyInterface] = number % 2 === 1 ? ['baseline', 'console'] : ['console', 'baseline'];
    setConditionOrder(orderOverride === 'auto' ? assigned : [orderOverride, orderOverride === 'baseline' ? 'console' : 'baseline']);
    setStage('condition');
  };

  const resetTaskState = async (): Promise<boolean> => {
    setTaskResetting(true);
    setTaskResetError('');
    try {
      const reset = await fetch('/api/admin/task-reset', { method: 'POST' });
      if (!reset.ok) throw new Error('Could not reset demo task data.');
      const response = await fetch('/api/admin/state', { cache: 'no-store' });
      if (!response.ok) throw new Error('Could not reload reset task data.');
      const { state: seededState } = await response.json() as { state: typeof store.state };
      dispatch({ type: 'HYDRATE', state: seededState });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not reset demo task data.';
      setTaskResetError(message);
      return false;
    } finally {
      setTaskResetting(false);
    }
  };

  const startSession = async () => {
    if (!await resetTaskState()) return;
    const session: StudySession = {
      id: `study-${Date.now()}-${participant.code}`,
      participant,
      consentAt,
      conditionOrder,
      startedAt: new Date().toISOString(),
      completedAt: '',
      interfaces: { baseline: { tasks: [], susResponses: null, susScore: null }, console: { tasks: [], susResponses: null, susScore: null } },
      preferredInterface: '', easiestPart: '', hardestPart: '', confusingLabels: '', suggestions: '', limitations: '', events: [],
    };
    StudyLogger.clearEvents();
    StudyLogger.enableStudyMode();
    setDraft(session);
    setInterfaceIndex(0);
    setTaskIndex(0);
    setStage('task');
  };

  const startTask = async () => {
    if (!currentTask || !draft) return;
    if (!await resetTaskState()) return;
    const startedAt = Date.now();
    setRunStartedAt(startedAt);
    setSeconds(0);
    setAssistance(0);
    setHelpHint('');
    setAnswerFields({ grade: '', winRate: '', database: '', api: '' });
    setEventStartIndex(StudyLogger.getEvents().length);
    StudyLogger.setContext({ taskId: currentTask.id, interface: currentInterface, targetId });
    StudyLogger.log({ type: 'task_start', target: currentTask.title, route: `/${currentInterface}/dashboard`, detail: `target=${targetId}` });
  };

  const answerValue = () => currentTask?.id === 'T3'
    ? `${answerFields.grade}, ${answerFields.winRate}%`
    : currentTask?.id === 'T4'
      ? `Database ${answerFields.database}; API ${answerFields.api}`
      : '';

  const endTask = async (outcome: 'completed' | 'given_up') => {
    if (!currentTask || !runStartedAt || !draft) return;
    const endedAt = Date.now();
    const answer = answerValue();
    let snapshot = await readCurrentAdminState(store.state);
    let success = outcome === 'completed' && currentTask.successCheck(snapshot, answer, targetId);
    for (let attempt = 0; outcome === 'completed' && !success && attempt < 4; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      snapshot = await readCurrentAdminState(snapshot);
      success = currentTask.successCheck(snapshot, answer, targetId);
    }
    if (outcome === 'completed' && !success) StudyLogger.log({ type: 'error', target: currentTask.id, detail: 'Participant claimed done but the success check did not pass.' });
    StudyLogger.log({ type: 'task_end', target: currentTask.title, route: `/${currentInterface}/dashboard`, detail: `outcome=${outcome}; success=${success}` });
    const taskEvents = StudyLogger.getEvents().slice(eventStartIndex);
    const errorEvents = taskEvents.filter((event) => event.type === 'error' || event.type === 'manual_error');
    const record: TaskRunRecord = {
      id: `${draft.id}-${currentInterface}-${currentTask.id}`,
      taskId: currentTask.id as TaskId,
      interface: currentInterface,
      targetId,
      startedAt: runStartedAt,
      endedAt,
      elapsedMs: endedAt - runStartedAt,
      outcome,
      success,
      errors: errorEvents.length,
      assistance,
      answer,
      seqScore: null,
      observation: '',
      confirmationShown: taskEvents.some((event) => event.type === 'confirm_dialog_shown'),
      undoUsed: taskEvents.some((event) => event.type === 'undo_used'),
      errorNotes: errorEvents.map((event) => event.detail ?? event.target ?? 'Observed error'),
    };
    updateDraftInterface(currentInterface, (result) => ({ ...result, tasks: [...result.tasks, record] }));
    StudyLogger.setContext({});
    setRunStartedAt(null);
    setSeq(4);
    setObservation('');
    setStage('seq');
  };

  const needHelp = () => {
    if (!currentTask) return;
    setAssistance((count) => count + 1);
    setHelpHint(currentTask.hint);
    StudyLogger.log({ type: 'help_request', target: currentTask.id, detail: currentTask.hint, route: `/${currentInterface}/dashboard` });
  };

  const submitSEQ = () => {
    updateDraftInterface(currentInterface, (result) => {
      const tasks = [...result.tasks];
      const latest = tasks[tasks.length - 1];
      if (latest) tasks[tasks.length - 1] = { ...latest, seqScore: seq, observation };
      return { ...result, tasks };
    });
    const nextIndex = taskIndex + 1;
    if (nextIndex < STUDY_TASKS.length) { setTaskIndex(nextIndex); setStage('task'); }
    else { setSus(Array(10).fill(0)); setStage('sus'); }
  };

  const submitSUS = async () => {
    if (sus.some((score) => score < 1 || score > 5)) return;
    const score = scoreSUS(sus);
    updateDraftInterface(currentInterface, (result) => ({ ...result, susResponses: sus, susScore: score }));
    if (interfaceIndex === 0) {
      if (!await resetTaskState()) return;
      const nextIndex = 1;
      setInterfaceIndex(nextIndex);
      setTaskIndex(0);
      setStage('interface-ready');
    } else {
      setStage('interview');
    }
  };

  const saveCompletedSession = async () => {
    if (!draft) return;
    const completed: StudySession = {
      ...draft,
      completedAt: new Date().toISOString(),
      preferredInterface: interview.preference,
      easiestPart: interview.easiest,
      hardestPart: interview.hardest,
      confusingLabels: interview.labels,
      suggestions: interview.suggestions,
      limitations: interview.limitations,
      events: StudyLogger.getEvents(),
    };
    try {
      await saveStudySession(completed);
      StudyLogger.disableStudyMode();
      setSavedSession(completed);
      setDraft(completed);
      setStage('done');
    } catch (error) {
      window.alert(error instanceof Error ? error.message : 'Could not save the participant session to data/blm.db.');
    }
  };

  const withdraw = () => {
    if (!window.confirm('Withdraw and delete this unfinished session?')) return;
    StudyLogger.clearEvents();
    StudyLogger.disableStudyMode();
    setDraft(null);
    setRunStartedAt(null);
    setConsentAccepted(false);
    setStage('consent');
    router.replace('/study/session');
  };

  const exportJSON = () => { if (savedSession) download(`${savedSession.participant.code}-session.json`, JSON.stringify(savedSession, null, 2), 'application/json'); };
  const exportCSV = () => {
    if (!savedSession) return;
    const rows: unknown[][] = [['participant', 'interface', 'task', 'target', 'success', 'time_ms', 'errors', 'assistance', 'seq', 'confirmation', 'undo']];
    for (const iface of interfaces) for (const task of savedSession.interfaces[iface].tasks) rows.push([savedSession.participant.code, iface, task.taskId, task.targetId, task.success, task.elapsedMs, task.errors, task.assistance, task.seqScore ?? '', task.confirmationShown, task.undoUsed]);
    download(`${savedSession.participant.code}-tasks.csv`, rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n'), 'text/csv');
  };

  const setHealth = (status: HealthStatus) => {
    const lastChecked = new Date().toISOString();
    const latency = status === 'healthy' ? 18 : status === 'degraded' ? 850 : 0;
    dispatch({ type: 'SET_HEALTH_OVERRIDE', override: { overall: status, services: [{ name: 'Database', status, latencyMs: latency, lastChecked }, { name: 'API', status, latencyMs: status === 'healthy' ? 24 : latency, lastChecked }] } });
  };

  const startHref = `/${currentInterface}/dashboard`;
  const taskCount = draft?.interfaces[currentInterface].tasks.length ?? 0;

  return <div className="mx-auto max-w-5xl space-y-5">
    <header className="flex flex-wrap items-end justify-between gap-3"><div><p className="mb-1 text-xs font-semibold uppercase tracking-[.15em] text-indigo-300">Participant session</p><h1 className="font-display text-2xl font-bold">Usability study runner</h1><p className="mt-1 text-xs text-slate-400">Consent is required. Session results are saved only when the participant completes the flow.</p></div><div className="flex flex-wrap gap-2">{(stage === 'condition' || stage === 'task') && !runStartedAt && <button type="button" disabled={taskResetting} onClick={() => void resetTaskState()} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs text-slate-200 disabled:opacity-50">{taskResetting ? 'Resetting…' : 'Reset task state'}</button>}{draft && stage !== 'done' && <button type="button" onClick={withdraw} className="min-h-11 rounded-lg border border-rose-400/20 px-3 text-xs text-rose-200">Withdraw and delete session</button>}</div></header>
    {taskResetError && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-500/10 p-3 text-xs text-rose-200">{taskResetError}</p>}
    {previewOnly && <p role="status" className="rounded-lg border border-amber-400/20 bg-amber-500/10 p-3 text-xs text-amber-100">Facilitator preview only. No participant responses or session data are saved.</p>}

    {stage === 'consent' && <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="text-lg font-semibold">Consent</h2><p className="mt-2 text-sm text-slate-300">Read the consent form before beginning. Participation is voluntary; the participant can stop at any point. Session data stays in this browser until exported.</p><details className="mt-4 rounded-xl border border-[#303550] bg-[#0F1223] p-4"><summary className="min-h-11 cursor-pointer py-2 text-sm font-medium text-indigo-200">Read full consent form</summary><pre className="max-h-[50vh] overflow-auto whitespace-pre-wrap font-sans text-xs leading-relaxed text-slate-300">{consentText}</pre></details><label className="mt-5 flex items-start gap-3 rounded-xl border border-[#303550] p-4 text-sm"><input type="checkbox" checked={consentAccepted} onChange={(event) => setConsentAccepted(event.target.checked)} className="mt-1 size-4 accent-indigo-400"/><span>I have read the form and agree to participate. I understand participation is voluntary and I may withdraw.</span></label><button type="button" disabled={!consentAccepted} onClick={acceptConsent} className="mt-4 min-h-11 rounded-xl bg-indigo-500 px-5 text-sm font-semibold text-white disabled:opacity-40">I Agree and Begin</button></section>}

    {stage === 'participant' && <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="text-lg font-semibold">Participant information</h2><p className="mt-1 text-xs text-slate-400">Do not enter a real name, email address, or other identifying detail.</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-xs text-slate-300">Anonymous code<input value={participant.code} onChange={(event) => setParticipant({ ...participant, code: event.target.value })} placeholder="P01" className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><label className="text-xs text-slate-300">Role<select value={participant.role} onChange={(event) => setParticipant({ ...participant, role: event.target.value as ParticipantInfo['role'] })} className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"><option value="admin">Admin</option><option value="mentor">Mentor</option><option value="student-trader">Student-trader</option><option value="other">Other</option></select></label><label className="text-xs text-slate-300">Prior admin-dashboard experience (1-5)<select value={participant.adminDashboardExperience} onChange={(event) => setParticipant({ ...participant, adminDashboardExperience: Number(event.target.value) })} className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm">{[1,2,3,4,5].map((value) => <option key={value} value={value}>{value}</option>)}</select></label><label className="text-xs text-slate-300">Age range (optional)<select value={participant.ageRange ?? ''} onChange={(event) => setParticipant({ ...participant, ageRange: event.target.value || undefined })} className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"><option value="">Prefer not to say</option><option>18-24</option><option>25-34</option><option>35-44</option><option>45+</option></select></label><label className="text-xs text-slate-300 sm:col-span-2">Device and monitor<input value={participant.device} onChange={(event) => setParticipant({ ...participant, device: event.target.value })} placeholder="Laptop, 1920 x 1080 external display" className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label></div>{participantError && <p role="alert" className="mt-3 text-sm text-rose-300">{participantError}</p>}<button type="button" onClick={submitParticipant} className="mt-5 min-h-11 rounded-xl bg-indigo-500 px-5 text-sm font-semibold text-white">Continue</button></section>}

    {stage === 'condition' && <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="text-lg font-semibold">Condition assignment</h2><p className="mt-2 text-sm text-slate-400">Order is counterbalanced by participant number (odd: baseline then console; even: console then baseline). The assignment is for the facilitator.</p><label className="mt-4 block max-w-sm text-xs text-slate-300">Facilitator override<select value={orderOverride} onChange={(event) => setOrderOverride(event.target.value as typeof orderOverride)} className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"><option value="auto">Automatic (recommended)</option><option value="baseline">Baseline first</option><option value="console">Console first</option></select></label><p className="mt-4 text-sm text-indigo-200">Assigned: {conditionOrder.map(interfaceName).join(' then ')}</p><label className="mt-5 flex min-h-11 items-center gap-3 text-sm text-slate-300"><input type="checkbox" checked={showTimer} onChange={(event) => setShowTimer(event.target.checked)} className="size-4 accent-indigo-400"/>Show task timer to participant</label><div className="mt-5 grid gap-3 rounded-xl border border-amber-400/15 bg-amber-500/[.05] p-4 sm:grid-cols-[1fr_auto] sm:items-center"><div><div className="text-sm font-medium">Facilitator health-state control</div><p className="mt-1 text-xs text-slate-400">Use the same health state for both interfaces. Current: {conditionOrder.map(() => currentHealth.overall).join(' / ')}.</p></div><div className="flex gap-2">{(['healthy','degraded','down'] as HealthStatus[]).map((status) => <button key={status} type="button" onClick={() => setHealth(status)} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs capitalize text-slate-200">{status}</button>)}</div></div><p className="mt-4 text-xs text-slate-500">Starting resets demo data to the same seed. No session record is written until the study is finished.</p><button type="button" onClick={startSession} className="mt-4 min-h-11 rounded-xl bg-indigo-500 px-5 text-sm font-semibold text-white">Start participant session</button></section>}

    {stage === 'interface-ready' && <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-6"><p className="text-xs uppercase tracking-widest text-indigo-300">Facilitator step</p><h2 className="mt-2 text-xl font-semibold">Next interface: {interfaceName(currentInterface)}</h2><p className="mt-2 text-sm text-slate-400">Demo data has been reset to the seed before the second interface. Keep the task prompts and study setup the same.</p><button type="button" onClick={() => { setTaskIndex(0); setStage('task'); }} className="mt-5 min-h-11 rounded-xl bg-indigo-500 px-5 text-sm font-semibold text-white">Begin {interfaceName(currentInterface)}</button></section>}

    {(stage === 'task' || stage === 'seq') && currentTask && <section className="space-y-4"><div className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs uppercase tracking-wider text-slate-500">{interfaceName(currentInterface)} · Task {taskIndex + 1} of {STUDY_TASKS.length}</p><h2 className="mt-1 text-lg font-semibold">{currentTask.title}</h2><p className="mt-3 text-sm text-slate-200">{taskPrompt}</p></div><div className="flex items-center gap-2">{showTimer && runStartedAt && <span className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#0F1223] px-3 font-mono text-sm"><Timer className="size-4"/>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2,'0')}</span>}<a href={startHref} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#343958] px-3 text-xs text-slate-300">Open separately <ExternalLink className="size-3.5"/></a></div></div></div>

      {stage === 'task' && <><div className="overflow-hidden rounded-2xl border border-[#23274A] bg-[#101326]">{!runStartedAt ? <div className="grid min-h-[48vh] place-items-center p-8 text-center"><div><p className="text-sm text-slate-300">The participant interface will open here.</p><p className="mt-1 text-xs text-slate-500">Start the task when the participant is ready.</p><button type="button" disabled={taskResetting} onClick={startTask} className="mt-5 min-h-11 rounded-xl bg-indigo-500 px-6 text-sm font-semibold text-white disabled:opacity-50">{taskResetting ? 'Resetting task state…' : 'Start task'}</button></div></div> : <iframe key={`${currentInterface}-${taskIndex}`} ref={iframeRef} title={`${interfaceName(currentInterface)} interface for ${currentTask.id}`} src={startHref} className="h-[58vh] min-h-[420px] w-full bg-[#0B0D17]"/>}</div>
        <div className="grid gap-4 rounded-2xl border border-[#23274A] bg-[#12152A] p-4 sm:grid-cols-[1fr_auto] sm:items-start"><div className="space-y-3">{currentTask.id === 'T3' && <div className="grid gap-3 sm:grid-cols-2"><label className="text-xs text-slate-300">AI Grade<input value={answerFields.grade} onChange={(event) => setAnswerFields({ ...answerFields, grade: event.target.value })} placeholder="Participant answer" className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><label className="text-xs text-slate-300">Win Rate<input value={answerFields.winRate} onChange={(event) => setAnswerFields({ ...answerFields, winRate: event.target.value })} placeholder="For example, 72.2" className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label></div>}{currentTask.id === 'T4' && <div className="grid gap-3 sm:grid-cols-2">{orderedStatuses.map((service) => <label key={service.name} className="text-xs text-slate-300">{service.name} status<select value={service.name === 'Database' ? answerFields.database : answerFields.api} onChange={(event) => setAnswerFields({ ...answerFields, [service.name === 'Database' ? 'database' : 'api']: event.target.value })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"><option value="">Select status</option><option value="healthy">Healthy / online</option><option value="degraded">Degraded / high latency</option><option value="down">Down / offline</option></select></label>)}</div>}{helpHint && <p className="rounded-lg border border-amber-400/20 bg-amber-500/[.06] p-3 text-xs text-amber-100">Facilitator hint: {helpHint}</p>}</div><div className="flex flex-wrap gap-2 sm:justify-end">{runStartedAt && <><button type="button" onClick={needHelp} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs text-slate-200">I need help ({assistance})</button><button type="button" onClick={() => endTask('given_up')} className="min-h-11 rounded-lg border border-rose-400/20 px-3 text-xs text-rose-200">Give up</button><button type="button" onClick={() => endTask('completed')} className="min-h-11 rounded-lg bg-indigo-500 px-4 text-xs font-semibold text-white">I&apos;m done</button></>}</div></div></>}

      {stage === 'seq' && <div className="grid gap-4 rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><div className="flex items-center gap-2 text-sm font-semibold">{draft?.interfaces[currentInterface].tasks.at(-1)?.success ? <CheckCircle2 className="size-4 text-emerald-300"/> : <XCircle className="size-4 text-amber-300"/>}Success check: {draft?.interfaces[currentInterface].tasks.at(-1)?.success ? 'passed' : 'not met'}</div><label className="text-sm">Overall, how easy or difficult was this task? (SEQ)<select value={seq} onChange={(event) => setSeq(Number(event.target.value))} className="mt-2 min-h-11 w-full max-w-sm rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm">{[1,2,3,4,5,6,7].map((value) => <option key={value} value={value}>{value} - {value === 1 ? 'Very difficult' : value === 7 ? 'Very easy' : 'Between'}</option>)}</select></label><label className="text-sm">Facilitator observation notes<textarea value={observation} onChange={(event) => setObservation(event.target.value)} rows={3} placeholder="Observed difficulties, workarounds, or notable behavior" className="mt-2 w-full rounded-lg border border-[#343958] bg-[#0F1223] p-3 text-sm"/></label><button type="button" onClick={submitSEQ} className="min-h-11 justify-self-start rounded-xl bg-indigo-500 px-5 text-sm font-semibold text-white">Save rating and continue</button></div>}
    </section>}

    {stage === 'sus' && <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><p className="text-xs uppercase tracking-wider text-indigo-300">{interfaceName(currentInterface)} usability questionnaire</p><h2 className="mt-1 text-lg font-semibold">System Usability Scale (SUS)</h2><p className="mt-1 text-xs text-slate-400">For each statement choose 1 (strongly disagree) to 5 (strongly agree).</p><div className="mt-4 space-y-3">{susItems.map((item,index) => <fieldset key={item} className="rounded-xl border border-[#292D48] p-3"><legend className="px-1 text-sm">{index + 1}. {item}</legend><div className="mt-2 flex flex-wrap gap-2">{[1,2,3,4,5].map((value) => <label key={value} className="flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-lg border border-[#343958] px-2 text-xs"><input type="radio" name={`sus-${index}`} checked={sus[index] === value} onChange={() => setSus((current) => current.map((score,index2) => index2 === index ? value : score))} className="accent-indigo-400"/>{value}</label>)}</div></fieldset>)}</div><button type="button" disabled={sus.some((score) => score === 0)} onClick={submitSUS} className="mt-5 min-h-11 rounded-xl bg-indigo-500 px-5 text-sm font-semibold text-white disabled:opacity-40">Submit SUS for {interfaceName(currentInterface)}</button></section>}

    {stage === 'interview' && <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="text-lg font-semibold">Post-test interview</h2><p className="mt-1 text-xs text-slate-400">Free-text fields are optional. Keep comments anonymous.</p><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-xs text-slate-300">Preferred interface<select value={interview.preference} onChange={(event) => setInterview({ ...interview, preference: event.target.value as typeof interview.preference })} className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"><option value="">Select</option><option value="baseline">Baseline</option><option value="console">Console</option><option value="no-preference">No preference</option></select></label><label className="text-xs text-slate-300">What was easiest?<input value={interview.easiest} onChange={(event) => setInterview({ ...interview, easiest: event.target.value })} className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><label className="text-xs text-slate-300">What was hardest?<input value={interview.hardest} onChange={(event) => setInterview({ ...interview, hardest: event.target.value })} className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><label className="text-xs text-slate-300">Any confusing labels?<input value={interview.labels} onChange={(event) => setInterview({ ...interview, labels: event.target.value })} className="mt-2 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><label className="text-xs text-slate-300 sm:col-span-2">Suggestions<textarea rows={3} value={interview.suggestions} onChange={(event) => setInterview({ ...interview, suggestions: event.target.value })} className="mt-2 w-full rounded-lg border border-[#343958] bg-[#0F1223] p-3 text-sm"/></label></div><button type="button" onClick={saveCompletedSession} className="mt-5 min-h-11 rounded-xl bg-indigo-500 px-5 text-sm font-semibold text-white">Finish and save session</button></section>}

    {stage === 'done' && savedSession && <section className="rounded-2xl border border-emerald-400/20 bg-[#12152A] p-6"><div className="flex items-center gap-3"><CheckCircle2 className="size-6 text-emerald-300"/><div><h2 className="text-lg font-semibold">Session saved</h2><p className="text-xs text-slate-400">Participant {savedSession.participant.code} · data saved locally</p></div></div><div className="mt-5 grid gap-3 sm:grid-cols-2">{interfaces.map((iface) => <div key={iface} className="rounded-xl border border-[#292D48] p-4"><div className="text-sm font-semibold">{interfaceName(iface)}</div><div className="mt-2 text-xs text-slate-400">SUS: {savedSession.interfaces[iface].susScore} · Tasks successful: {savedSession.interfaces[iface].tasks.filter((task) => task.success).length}/5</div></div>)}</div><div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={exportJSON} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#343958] px-4 text-sm"><Download className="size-4"/>Export JSON</button><button type="button" onClick={exportCSV} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#343958] px-4 text-sm"><Download className="size-4"/>Export CSV</button><button type="button" onClick={() => router.push('/study/results')} className="min-h-11 rounded-lg bg-indigo-500 px-4 text-sm font-semibold">View results</button></div></section>}

    {draft && stage !== 'done' && <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500"><span>Participant {participant.code}</span><span>|</span><span>{interfaceName(currentInterface)}</span><span>|</span><span>{taskCount}/{STUDY_TASKS.length} tasks recorded</span>{stage === 'task' && runStartedAt && <span className="ml-auto flex items-center gap-1"><Timer className="size-3.5"/>Facilitator error hotkey: Alt+E</span>}</div>}
  </div>;
}
