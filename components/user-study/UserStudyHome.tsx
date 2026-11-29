'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldCheck, Trash2 } from 'lucide-react';
import {
  accountEmailFor,
  accountPasswordFor,
  aliasFor,
  normalizeCode,
  type UserParticipant,
} from '@/lib/user-study/tasks';
import {
  createUserParticipant,
  readUserParticipantDirectory,
  withdrawUserParticipant,
} from '@/lib/user-study/storage';

type Stage = 'consent' | 'info' | 'ready';

const YEARS = ['1', '2', '3', '4', '5+'];
const EXPERIENCE: Array<{ value: string; label: string }> = [
  { value: 'none', label: 'No trading experience' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
];

export default function UserStudyHome() {
  const [stage, setStage] = useState<Stage>('consent');
  const [accepted, setAccepted] = useState(false);
  const [form, setForm] = useState({ code: 'P01', studyYear: '3', experience: 'beginner' });
  const [participant, setParticipant] = useState<UserParticipant | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [withdrawCode, setWithdrawCode] = useState('');
  const [nextCode, setNextCode] = useState('');
  const [usedCodes, setUsedCodes] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    void readUserParticipantDirectory()
      .then((directory) => {
        if (!active) return;
        setNextCode(directory.nextCode);
        setUsedCodes(directory.participants.map((item) => item.code));
        setForm((value) => (value.code === 'P01' ? { ...value, code: directory.nextCode } : value));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const code = normalizeCode(form.code);
  const email = code ? accountEmailFor(code) : '';

  const register = async () => {
    setBusy(true);
    setNotice('');
    try {
      const created = await createUserParticipant({
        code,
        studyYear: form.studyYear,
        experience: form.experience,
      });
      setParticipant(created);
      setStage('ready');
      setWithdrawCode(created.code);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not register the participant.');
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async () => {
    const target = normalizeCode(withdrawCode);
    if (!target) return;
    if (!window.confirm(`Delete participant ${target}, their test account and all of their study data? This cannot be undone.`)) return;
    setBusy(true);
    setNotice('');
    try {
      const result = await withdrawUserParticipant(target);
      setNotice(`Participant ${target} deleted (${result.accountDeleted} test account removed, all study rows removed).`);
      if (participant?.code === target) setParticipant(null);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Could not withdraw the participant.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header className="space-y-2">
        <p className="text-xs uppercase tracking-[0.18em] text-indigo-300">Regular-user study</p>
        <h1 className="font-display text-2xl font-semibold">Student trader usability session</h1>
        <p className="text-sm leading-relaxed text-slate-300">
          This toolkit records how a regular user completes five everyday trading tasks. It is separate from the
          administrator study: only the tables prefixed <code className="text-indigo-200">user_study_</code> are used.
        </p>
      </header>

      {notice ? (
        <div className="rounded-xl border border-indigo-400/40 bg-indigo-500/10 px-4 py-3 text-sm text-indigo-100" role="status">
          {notice}
        </div>
      ) : null}

      {stage === 'consent' ? (
        <section className="space-y-4 rounded-2xl border border-[#23274A] bg-[#11142A] p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <ShieldCheck className="size-5 text-indigo-300" aria-hidden /> Information and consent
          </h2>
          <div className="space-y-3 text-sm leading-relaxed text-slate-300">
            <p>
              You will use a practice trading account created only for this study. While you work, the page records
              task start and end times, whether the task succeeded, how many errors and help requests you report, a
              one-question ease rating after each task, ten usability statements at the end, and three short comments.
            </p>
            <p>
              It also records clicks and page changes inside the study app so the researcher can see where you went.
              Typed values, passwords and real personal details are not stored in the study tables.
            </p>
            <p>
              Participation is voluntary. You can stop at any time. Use the withdraw box at the bottom of this page to
              delete your study data and the practice account immediately.
            </p>
            <p className="rounded-lg border border-[#23274A] bg-black/20 px-3 py-2 text-xs text-slate-400">
              Data controller: the course project team. Data stays in the local SQLite database on this machine and is
              used only for the HCI usability report.
            </p>
          </div>
          <label className="flex items-start gap-3 rounded-lg border border-[#23274A] p-3 text-sm">
            <input
              type="checkbox"
              className="mt-0.5 size-4 accent-indigo-400"
              checked={accepted}
              onChange={(event) => setAccepted(event.target.checked)}
            />
            <span>I have read the information above and I agree to take part in this study.</span>
          </label>
          <button
            type="button"
            disabled={!accepted}
            onClick={() => setStage('info')}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Continue <ArrowRight className="size-4" aria-hidden />
          </button>
        </section>
      ) : null}

      {stage === 'info' ? (
        <section className="space-y-4 rounded-2xl border border-[#23274A] bg-[#11142A] p-5">
          <h2 className="font-display text-lg font-semibold">Participant details</h2>
          <p className="text-xs text-slate-400">Use a code, not your real name. The code links the tasks, ratings and comments.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="mb-1 block text-slate-300">Participant code</span>
              <input
                value={form.code}
                onChange={(event) => setForm((value) => ({ ...value, code: event.target.value.toUpperCase() }))}
                maxLength={12}
                className="min-h-11 w-full rounded-lg border border-[#2C315C] bg-[#0B0D17] px-3 font-mono text-sm outline-none focus:border-indigo-400"
                placeholder="P01"
              />
              {usedCodes.includes(code) ? (
                <span className="mt-1 block text-xs text-rose-300">
                  Code {code} is already in use. Use {nextCode || 'the next free code'}.
                </span>
              ) : (
                <span className="mt-1 block text-xs text-slate-400">Next free code: {nextCode || 'P01'}</span>
              )}
            </label>
            <label className="block text-sm">
              <span className="mb-1 block text-slate-300">Study year</span>
              <select
                value={form.studyYear}
                onChange={(event) => setForm((value) => ({ ...value, studyYear: event.target.value }))}
                className="min-h-11 w-full rounded-lg border border-[#2C315C] bg-[#0B0D17] px-3 text-sm outline-none focus:border-indigo-400"
              >
                {YEARS.map((year) => (
                  <option key={year} value={year}>
                    Year {year}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm sm:col-span-2">
              <span className="mb-1 block text-slate-300">Trading experience</span>
              <select
                value={form.experience}
                onChange={(event) => setForm((value) => ({ ...value, experience: event.target.value }))}
                className="min-h-11 w-full rounded-lg border border-[#2C315C] bg-[#0B0D17] px-3 text-sm outline-none focus:border-indigo-400"
              >
                {EXPERIENCE.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="rounded-lg border border-[#23274A] bg-black/20 p-3 text-xs text-slate-300">
            <p className="mb-1 text-slate-400">Practice account that will be used</p>
            <p className="font-mono">{email}</p>
            <p className="mt-2 text-slate-400">Profile alias the participant will set</p>
            <p className="font-mono">{aliasFor(code || 'P01')}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || !/^[A-Z0-9_-]{2,12}$/.test(code) || usedCodes.includes(code)}
              onClick={register}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {busy ? 'Saving.' : 'Register participant'} <ArrowRight className="size-4" aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setStage('consent')}
              className="inline-flex min-h-11 items-center rounded-lg border border-[#2C315C] px-4 text-sm text-slate-300"
            >
              Back
            </button>
          </div>
        </section>
      ) : null}

      {stage === 'ready' && participant ? (
        <section className="space-y-4 rounded-2xl border border-emerald-400/30 bg-emerald-500/5 p-5">
          <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
            <CheckCircle2 className="size-5 text-emerald-300" aria-hidden /> {participant.code} is ready
          </h2>
          <p className="text-sm text-slate-300">
            Give these credentials to the participant. They will use them for the sign-up and login tasks.
          </p>
          <dl className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-lg border border-[#23274A] bg-[#0B0D17] p-3">
              <dt className="text-xs uppercase tracking-wide text-slate-400">Email</dt>
              <dd className="mt-1 break-all font-mono text-sm">{accountEmailFor(participant.code)}</dd>
            </div>
            <div className="rounded-lg border border-[#23274A] bg-[#0B0D17] p-3">
              <dt className="text-xs uppercase tracking-wide text-slate-400">Password</dt>
              <dd className="mt-1 font-mono text-sm">{accountPasswordFor(participant.code)}</dd>
            </div>
          </dl>
          <p className="text-xs text-slate-400">
            The password is derived from the code and is shown only here; it is never written to the study tables.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/study-user/session?code=${encodeURIComponent(participant.code)}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-indigo-500 px-4 text-sm font-medium text-white"
            >
              Open session runner <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/study-user/results"
              className="inline-flex min-h-11 items-center rounded-lg border border-[#2C315C] px-4 text-sm text-slate-300"
            >
              View results
            </Link>
          </div>
        </section>
      ) : null}

      <section className="space-y-3 rounded-2xl border border-rose-400/25 bg-[#11142A] p-5">
        <h2 className="flex items-center gap-2 font-display text-base font-semibold text-rose-200">
          <Trash2 className="size-4" aria-hidden /> Withdraw and delete data
        </h2>
        <p className="text-xs leading-relaxed text-slate-400">
          Deletes the participant row, all sessions, task runs, events, SUS ratings and comments, plus the practice
          account and everything it created. You must be signed in as that participant or as an administrator.
        </p>
        <p className="rounded-lg border border-rose-400/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-200">
          Warning: this deletes your study data and the practice login account. It cannot be undone.
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            value={withdrawCode}
            onChange={(event) => setWithdrawCode(event.target.value.toUpperCase())}
            maxLength={12}
            placeholder="Participant code"
            className="min-h-11 w-40 rounded-lg border border-[#2C315C] bg-[#0B0D17] px-3 font-mono text-sm outline-none focus:border-rose-400"
          />
          <button
            type="button"
            disabled={busy || !withdrawCode.trim()}
            onClick={withdraw}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-rose-400/50 px-4 text-sm text-rose-200 disabled:opacity-40"
          >
            Withdraw and delete my data
          </button>
        </div>
      </section>
    </div>
  );
}
