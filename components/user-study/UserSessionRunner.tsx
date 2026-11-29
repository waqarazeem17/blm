'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type SyntheticEvent } from 'react';
import { ArrowRight, CheckCircle2, ExternalLink, Timer, Trash2, XCircle } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { scoreSUS } from '@/lib/study/stats';
import {
  accountEmailFor,
  accountPasswordFor,
  EMPTY_USER_STATE,
  normalizeCode,
  userStudyTasks,
  type UserParticipant,
  type UserStudyEvent,
  type UserStudySession,
  type UserStudyState,
  type UserTaskRun,
} from '@/lib/user-study/tasks';
import {
  readUserParticipants,
  readUserStudyState,
  saveUserSession,
  withdrawUserParticipant,
} from '@/lib/user-study/storage';

type Stage = 'loading' | 'setup' | 'task' | 'seq' | 'sus' | 'comments' | 'done' | 'error';

const SUS_ITEMS = [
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

const SEQ_LABELS = ['Very hard', 'Hard', 'Somewhat hard', 'Neutral', 'Somewhat easy', 'Easy', 'Very easy'];

type PendingRun = Omit<UserTaskRun, 'seqScore'>;

export default function UserSessionRunner() {
  const params = useSearchParams();
  const code = normalizeCode(params.get('code') ?? '');
  const tasks = useMemo(() => (code ? userStudyTasks(code) : []), [code]);

  const [participant, setParticipant] = useState<UserParticipant | null>(null);
  const [stage, setStage] = useState<Stage>('loading');
  const [notice, setNotice] = useState('');
  const [taskIndex, setTaskIndex] = useState(0);
  const [live, setLive] = useState<UserStudyState>(EMPTY_USER_STATE);
  const [answer, setAnswer] = useState('');
  const [errors, setErrors] = useState(0);
  const [assistance, setAssistance] = useState(0);
  const [runStartedAt, setRunStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [pending, setPending] = useState<PendingRun | null>(null);
  const [runs, setRuns] = useState<UserTaskRun[]>([]);
  const [events, setEvents] = useState<UserStudyEvent[]>([]);
  const [seq, setSeq] = useState(4);
  const [sus, setSus] = useState<number[]>(Array(10).fill(0));
  const [comments, setComments] = useState({ hard: '', good: '', change: '' });
  const [sessionStartedAt, setSessionStartedAt] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState<UserStudySession | null>(null);
  const [frameKey, setFrameKey] = useState(0);

  const answerRef = useRef('');
  const seqRef = useRef(4);
  const taskIndexRef = useRef(0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const lastRouteRef = useRef('');
  const lastDocRef = useRef<Document | null>(null);

  const task = tasks[taskIndex];

  const logEvent = useCallback((event: Omit<UserStudyEvent, 'at'>) => {
    setEvents((previous) => [...previous, { ...event, at: new Date().toISOString() }]);
  }, []);

  useEffect(() => {
    taskIndexRef.current = taskIndex;
  }, [taskIndex]);

  useEffect(() => {
    if (!code) {
      setNotice('Add a participant code to the runner URL, for example /study-user/session?code=P01.');
      setStage('error');
      return;
    }
    let active = true;
    void readUserParticipants()
      .then((participants) => {
        if (!active) return;
        const found = participants.find((item) => item.code === code);
        if (!found) {
          setNotice(`Participant ${code} is not registered. Add them on the study home page first.`);
          setStage('error');
          return;
        }
        setParticipant(found);
        setStage('setup');
      })
      .catch((error: unknown) => {
        if (!active) return;
        setNotice(error instanceof Error ? error.message : 'Could not load the participant.');
        setStage('error');
      });
    return () => {
      active = false;
    };
  }, [code]);

  useEffect(() => {
    if (stage !== 'task' || !runStartedAt) return;
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - runStartedAt) / 1000)), 500);
    return () => clearInterval(timer);
  }, [stage, runStartedAt]);

  useEffect(() => {
    if (stage !== 'task' || !participant) return;
    let active = true;
    const check = async () => {
      try {
        const state = await readUserStudyState(participant.code);
        if (active) setLive(state);
      } catch {
        // A failed poll is not a study event; the participant keeps working.
      }
    };
    void check();
    const timer = setInterval(check, 2000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [stage, taskIndex, participant]);

  useEffect(() => {
    if (typeof window !== 'undefined') lastRouteRef.current = '';
  }, [taskIndex, stage]);

  const successNow = task ? task.success(live, answer) : false;

  const beginTask = async (index: number) => {
    const next = tasks[index];
    if (!next) return;
    if (next.id === 'U2') {
      try {
        await fetch('/api/auth/logout', { method: 'POST' });
      } catch {
        // The participant can still log out from inside the app.
      }
    }
    setTaskIndex(index);
    setAnswer('');
    answerRef.current = '';
    setErrors(0);
    setAssistance(0);
    setPending(null);
    setSeq(4);
    seqRef.current = 4;
    setLive(EMPTY_USER_STATE);
    setRunStartedAt(Date.now());
    setElapsed(0);
    setFrameKey((value) => value + 1);
    setStage('task');
    logEvent({ type: 'task_start', taskId: next.id });
  };

  const startStudy = () => {
    setSessionStartedAt(new Date().toISOString());
    setRuns([]);
    setEvents([]);
    setSaved(null);
    logEvent({ type: 'consent', detail: `Consent recorded for ${code}.` });
    void beginTask(0);
  };

  const finishTask = async (gaveUp: boolean) => {
    if (!task || !participant) return;
    let state = live;
    try {
      state = await readUserStudyState(participant.code);
      setLive(state);
    } catch {
      // Fall back to the last polled state.
    }
    const ok = !gaveUp && task.success(state, answerRef.current);
    const endedAt = Date.now();
    const startedAt = runStartedAt ?? endedAt;
    const run: PendingRun = {
      id: `usr_${participant.code}_${task.id}_${endedAt}`,
      taskId: task.id,
      title: task.title,
      startedAt: new Date(startedAt).toISOString(),
      endedAt: new Date(endedAt).toISOString(),
      elapsedMs: Math.max(0, endedAt - startedAt),
      outcome: gaveUp ? 'given_up' : 'completed',
      success: ok,
      errors,
      assistance,
      answer: answerRef.current,
      notes: '',
    };
    setPending(run);
    setSeq(4);
    seqRef.current = 4;
    setStage('seq');
    logEvent({
      type: 'task_end',
      taskId: task.id,
      detail: `${ok ? 'success' : gaveUp ? 'given up' : 'failed'} after ${Math.round((endedAt - startedAt) / 1000)}s`,
    });
  };

  const confirmSeq = () => {
    if (!pending) return;
    const complete: UserTaskRun = { ...pending, seqScore: seqRef.current };
    const nextRuns = [...runs, complete];
    setRuns(nextRuns);
    setPending(null);
    if (taskIndex + 1 < tasks.length) {
      void beginTask(taskIndex + 1);
    } else {
      setStage('sus');
    }
  };

  const submit = async () => {
    if (!participant) return;
    setSaving(true);
    setNotice('');
    const completedAt = new Date().toISOString();
    const finalEvents = [...events, { type: 'session_saved' as const, at: completedAt }];
    const session: UserStudySession = {
      id: `uss_${participant.code}_${Date.now()}`,
      participant: {
        code: participant.code,
        studyYear: participant.studyYear,
        experience: participant.experience,
        accountEmail: accountEmailFor(participant.code),
      },
      consentAt: participant.consentAt,
      startedAt: sessionStartedAt || new Date().toISOString(),
      completedAt,
      tasks: runs,
      susResponses: sus,
      susScore: scoreSUS(sus),
      comments,
      events: finalEvents,
    };
    try {
      await saveUserSession(session);
      setEvents(finalEvents);
      setSaved(session);
      setStage('done');
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not save the session.');
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async () => {
    if (!participant) return;
    if (!window.confirm(`Delete participant ${participant.code}, their test account and all study data?`)) return;
    setSaving(true);
    setNotice('');
    try {
      await withdrawUserParticipant(participant.code);
      setNotice(`Participant ${participant.code} and all study data were deleted.`);
    } catch (error) {
      setNotice(
        error instanceof Error
          ? `${error.message} The runner is signed in as the participant until the last login task, so try again from the study home page.`
          : 'Could not delete the participant.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleFrameLoad = (event: SyntheticEvent<HTMLIFrameElement>) => {
    const frame = event.currentTarget;
    try {
      const win = frame.contentWindow;
      const doc = frame.contentDocument;
      if (!win || !doc) return;
      const route = win.location.pathname;
      if (route !== lastRouteRef.current) {
        lastRouteRef.current = route;
        logEvent({ type: 'navigate', route, taskId: tasks[taskIndexRef.current]?.id });
      }
      if (lastDocRef.current !== doc) {
        lastDocRef.current = doc;
        doc.addEventListener(
          'click',
          (clickEvent) => {
            const target = clickEvent.target as HTMLElement | null;
            const control = target?.closest('button, a, input, select, textarea, [role="button"]');
            if (!control) return;
            const label = (
              control.getAttribute('aria-label') ||
              control.textContent ||
              control.tagName ||
              ''
            )
              .replace(/\s+/g, ' ')
              .trim()
              .slice(0, 80);
            logEvent({
              type: 'click',
              route: win.location.pathname,
              taskId: tasks[taskIndexRef.current]?.id,
              detail: label,
            });
          },
          { capture: true },
        );
      }
    } catch {
      // Cross-document access is not expected on the same origin; ignore if it happens.
    }
  };

  const addError = () => {
    setErrors((value) => value + 1);
    logEvent({
      type: 'error',
      taskId: task?.id,
      route: iframeRef.current?.contentWindow?.location.pathname,
      detail: 'Participant reported an error.',
    });
  };

  const addHelp = () => {
    setAssistance((value) => value + 1);
    logEvent({ type: 'help_request', taskId: task?.id, detail: 'Participant requested help.' });
  };

  const susComplete = sus.every((value) => value >= 1 && value <= 5);

  if (stage === 'loading') {
    return <p className="text-sm text-slate-400">Loading participant...</p>;
  }

  if (stage === 'error') {
    return (
      <div className="space-y-4 rounded-2xl border border-rose-400/30 bg-rose-500/5 p-5">
        <h1 className="font-display text-lg font-semibold text-rose-100">Session runner</h1>
        <p className="text-sm text-slate-300">{notice}</p>
        <Link href="/study-user" className="inline-flex min-h-11 items-center rounded-lg bg-indigo-500 px-4 text-sm text-white">
          Back to study home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-indigo-300">Session runner</p>
          <h1 className="font-display text-xl font-semibold">
            {participant?.code} - regular-user tasks
          </h1>
        </div>
        {stage === 'task' ? (
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <Timer className="size-4 text-indigo-300" aria-hidden />
            <span className="font-mono tabular-nums">{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</span>
            <span className="text-xs text-slate-500">task timer</span>
          </div>
        ) : null}
      </header>

      {stage !== 'setup' && stage !== 'done' ? (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              Participant <span className="font-mono text-indigo-300">{participant?.code ?? code}</span>
            </span>
            <span>
              Task {Math.min(taskIndex + 1, tasks.length)} of {tasks.length}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Study progress"
            aria-valuemin={0}
            aria-valuemax={tasks.length}
            aria-valuenow={runs.length}
            className="h-2 overflow-hidden rounded-full bg-[#23274A]"
          >
            <div
              className="h-2 rounded-full bg-indigo-500 transition-all"
              style={{ width: `${tasks.length ? (runs.length / tasks.length) * 100 : 0}%` }}
            />
          </div>
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-xl border border-indigo-400/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-100" role="status">
          {notice}
        </div>
      ) : null}

      {stage === 'setup' ? (
        <section className="space-y-4 rounded-2xl border border-[#23274A] bg-[#11142A] p-5">
          <h2 className="font-display text-lg font-semibold">Before you start</h2>
          <p className="text-sm text-slate-300">
            The facilitator reads each task aloud. Work only inside the embedded app. Do not use other tabs.
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#23274A] bg-[#0B0D17] p-3">
              <p className="text-xs uppercase tracking-wide text-slate-400">Account email</p>
              <p className="mt-1 break-all font-mono text-sm">{accountEmailFor(participant?.code ?? code)}</p>
            </div>
            <div className="rounded-lg border border-[#23274A] bg-[#0B0D17] p-3">
              <p className="text-xs uppercase tracking-wide text-slate-400">Password</p>
              <p className="mt-1 font-mono text-sm">{accountPasswordFor(participant?.code ?? code)}</p>
            </div>
          </div>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-slate-300">
            {tasks.map((item) => (
              <li key={item.id}>
                <span className="font-mono text-xs text-indigo-300">{item.id}</span> {item.title}
              </li>
            ))}
          </ol>
          <button
            type="button"
            onClick={startStudy}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white"
          >
            Start first task <ArrowRight className="size-4" aria-hidden />
          </button>
        </section>
      ) : null}

      {stage === 'task' && task ? (
        <section className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <div className="space-y-4">
            <div className="rounded-2xl border border-[#23274A] bg-[#11142A] p-5">
              <p className="text-xs uppercase tracking-[0.18em] text-indigo-300">
                Task {taskIndex + 1} of {tasks.length} - {task.id}
              </p>
              <h2 className="mt-1 font-display text-lg font-semibold">{task.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-200">{task.prompt}</p>
              {(task.id === 'U1' || task.id === 'U2') && (
                <dl className="mt-3 space-y-1 rounded-lg border border-[#23274A] bg-black/20 p-3 font-mono text-xs">
                  <div className="flex gap-2">
                    <dt className="w-16 text-slate-400">Email</dt>
                    <dd className="break-all">{accountEmailFor(participant?.code ?? code)}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-16 text-slate-400">Password</dt>
                    <dd>{accountPasswordFor(participant?.code ?? code)}</dd>
                  </div>
                </dl>
              )}
              {task.id === 'U5' && (
                <p className="mt-3 rounded-lg border border-[#23274A] bg-black/20 p-3 font-mono text-xs">
                  Alias: Trader-{participant?.code ?? code}
                </p>
              )}
              {task.answerLabel ? (
                <label className="mt-3 block text-sm">
                  <span className="mb-1 block text-slate-300">{task.answerLabel}</span>
                  <input
                    value={answer}
                    onChange={(event) => {
                      setAnswer(event.target.value);
                      answerRef.current = event.target.value;
                    }}
                    placeholder={task.answerPlaceholder}
                    className="min-h-11 w-full rounded-lg border border-[#2C315C] bg-[#0B0D17] px-3 text-sm outline-none focus:border-indigo-400"
                  />
                </label>
              ) : null}
            </div>

            <div className="space-y-3 rounded-2xl border border-[#23274A] bg-[#11142A] p-5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${
                    successNow ? 'bg-emerald-500/15 text-emerald-200' : 'bg-slate-500/15 text-slate-300'
                  }`}
                >
                  {successNow ? <CheckCircle2 className="size-3.5" aria-hidden /> : <XCircle className="size-3.5" aria-hidden />}
                  {successNow ? 'Checked: task goal met' : 'Not detected yet'}
                </span>
                <span className="text-xs text-slate-500">Checked automatically from the app state every 2 s.</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={addError}
                  className="inline-flex min-h-10 items-center rounded-lg border border-[#2C315C] px-3 text-xs text-slate-200"
                >
                  + Error ({errors})
                </button>
                <button
                  type="button"
                  onClick={addHelp}
                  className="inline-flex min-h-10 items-center rounded-lg border border-[#2C315C] px-3 text-xs text-slate-200"
                >
                  + Help request ({assistance})
                </button>
                <button
                  type="button"
                  onClick={() => setFrameKey((value) => value + 1)}
                  className="inline-flex min-h-10 items-center rounded-lg border border-[#2C315C] px-3 text-xs text-slate-200"
                >
                  Reload app
                </button>
              </div>
              <div className="flex flex-wrap gap-2 border-t border-[#23274A] pt-3">
                <button
                  type="button"
                  onClick={() => void finishTask(false)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white"
                >
                  Finish task <ArrowRight className="size-4" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => void finishTask(true)}
                  className="inline-flex min-h-11 items-center rounded-lg border border-rose-400/40 px-4 text-sm text-rose-200"
                >
                  Give up
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#23274A] bg-[#0B0D17]">
            <div className="flex items-center justify-between gap-2 border-b border-[#23274A] px-3 py-2 text-xs text-slate-400">
              <span>
                Live app - <span className="font-mono">{task.entry}</span>
              </span>
              <a
                href={task.entry}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-indigo-300 hover:text-indigo-200"
              >
                Open tab <ExternalLink className="size-3.5" aria-hidden />
              </a>
            </div>
            <iframe
              key={frameKey}
              ref={iframeRef}
              src={task.entry}
              title={`Task ${task.id} app`}
              onLoad={handleFrameLoad}
              className="h-[70vh] w-full bg-[#0B0D17]"
            />
          </div>
        </section>
      ) : null}

      {stage === 'seq' && pending ? (
        <section className="space-y-4 rounded-2xl border border-[#23274A] bg-[#11142A] p-5">
          <div>
            <h2 className="font-display text-lg font-semibold">Task {taskIndex + 1} rating</h2>
            <p className="mt-1 text-sm text-slate-300">
              How easy or difficult was this task? <span className="text-slate-500">(SEQ, 1 = very hard, 7 = very easy)</span>
            </p>
          </div>
          <div className="grid grid-cols-7 gap-2">
            {SEQ_LABELS.map((label, index) => {
              const value = index + 1;
              return (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setSeq(value);
                    seqRef.current = value;
                  }}
                  title={label}
                  className={`min-h-14 rounded-lg border text-sm font-semibold ${
                    seq === value
                      ? 'border-indigo-400 bg-indigo-500/20 text-white'
                      : 'border-[#2C315C] text-slate-300 hover:border-indigo-400/50'
                  }`}
                >
                  {value}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-slate-400">
            Selected: {seq} - {SEQ_LABELS[seq - 1]}
          </p>
          <button
            type="button"
            onClick={confirmSeq}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white"
          >
            {taskIndex + 1 < tasks.length ? 'Next task' : 'Continue to SUS'} <ArrowRight className="size-4" aria-hidden />
          </button>
        </section>
      ) : null}

      {stage === 'sus' ? (
        <section className="space-y-4 rounded-2xl border border-[#23274A] bg-[#11142A] p-5">
          <div>
            <h2 className="font-display text-lg font-semibold">System Usability Scale</h2>
            <p className="mt-1 text-sm text-slate-300">1 = strongly disagree, 5 = strongly agree.</p>
          </div>
          <ol className="space-y-4">
            {SUS_ITEMS.map((item, index) => (
              <li key={item} className="space-y-2 border-b border-[#23274A] pb-3 last:border-0">
                <p className="text-sm text-slate-200">
                  {index + 1}. {item}
                </p>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() =>
                        setSus((previous) => previous.map((current, itemIndex) => (itemIndex === index ? value : current)))
                      }
                      className={`min-h-9 w-10 rounded-lg border text-xs ${
                        sus[index] === value
                          ? 'border-indigo-400 bg-indigo-500/20 text-white'
                          : 'border-[#2C315C] text-slate-300 hover:border-indigo-400/50'
                      }`}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ol>
          <button
            type="button"
            disabled={!susComplete}
            onClick={() => {
              logEvent({ type: 'sus', detail: `SUS score ${scoreSUS(sus).toFixed(1)}.` });
              setStage('comments');
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white disabled:opacity-40"
          >
            Continue to comments <ArrowRight className="size-4" aria-hidden />
          </button>
        </section>
      ) : null}

      {stage === 'comments' ? (
        <section className="space-y-4 rounded-2xl border border-[#23274A] bg-[#11142A] p-5">
          <div>
            <h2 className="font-display text-lg font-semibold">Three short questions</h2>
            <p className="mt-1 text-sm text-slate-300">Write in your own words. Short answers are fine.</p>
          </div>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-300">What was hardest?</span>
            <textarea
              value={comments.hard}
              onChange={(event) => setComments((value) => ({ ...value, hard: event.target.value }))}
              rows={3}
              className="w-full rounded-lg border border-[#2C315C] bg-[#0B0D17] px-3 py-2 text-sm outline-none focus:border-indigo-400"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-300">What was good?</span>
            <textarea
              value={comments.good}
              onChange={(event) => setComments((value) => ({ ...value, good: event.target.value }))}
              rows={3}
              className="w-full rounded-lg border border-[#2C315C] bg-[#0B0D17] px-3 py-2 text-sm outline-none focus:border-indigo-400"
            />
          </label>
          <label className="block text-sm">
            <span className="mb-1 block text-slate-300">What would you change?</span>
            <textarea
              value={comments.change}
              onChange={(event) => setComments((value) => ({ ...value, change: event.target.value }))}
              rows={3}
              className="w-full rounded-lg border border-[#2C315C] bg-[#0B0D17] px-3 py-2 text-sm outline-none focus:border-indigo-400"
            />
          </label>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              logEvent({ type: 'comments', detail: 'Open comments submitted.' });
              void submit();
            }}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white disabled:opacity-40"
          >
            {saving ? 'Saving.' : 'Save session'} <ArrowRight className="size-4" aria-hidden />
          </button>
        </section>
      ) : null}

      {stage === 'done' && saved ? (
        <section className="space-y-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/5 p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <CheckCircle2 className="size-5 text-emerald-300" aria-hidden /> Session saved
          </h2>
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-[#23274A] bg-[#0B0D17] p-3">
              <dt className="text-xs uppercase tracking-wide text-slate-400">Success</dt>
              <dd className="mt-1 font-display text-lg">
                {saved.tasks.filter((run) => run.success).length}/{saved.tasks.length}
              </dd>
            </div>
            <div className="rounded-lg border border-[#23274A] bg-[#0B0D17] p-3">
              <dt className="text-xs uppercase tracking-wide text-slate-400">Mean time</dt>
              <dd className="mt-1 font-display text-lg">
                {(saved.tasks.reduce((sum, run) => sum + run.elapsedMs, 0) / saved.tasks.length / 1000).toFixed(1)} s
              </dd>
            </div>
            <div className="rounded-lg border border-[#23274A] bg-[#0B0D17] p-3">
              <dt className="text-xs uppercase tracking-wide text-slate-400">SUS</dt>
              <dd className="mt-1 font-display text-lg">{saved.susScore.toFixed(1)}</dd>
            </div>
          </dl>
          <p className="text-sm text-slate-300">
            Thank you. The researcher can now open the results page. If you want your data removed, delete the practice
            account below.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/study-user/results"
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm text-white"
            >
              View results <ArrowRight className="size-4" aria-hidden />
            </Link>
            <button
              type="button"
              disabled={saving}
              onClick={() => void deleteAccount()}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-rose-400/40 px-4 text-sm text-rose-200 disabled:opacity-40"
            >
              <Trash2 className="size-4" aria-hidden /> Delete my account and data
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}
