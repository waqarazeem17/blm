'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download, Users } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { mean, sd } from '@/lib/study/stats';
import { readUserSessions } from '@/lib/user-study/storage';
import { normalizeCode, type UserStudySession } from '@/lib/user-study/tasks';

const csv = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`;

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

const pct = (value: number | null) => (value === null ? '-' : `${value.toFixed(1)}%`);
const num = (value: number | null, digits = 1) => (value === null ? '-' : value.toFixed(digits));

export default function UserStudyResults() {
  const params = useSearchParams();
  const filter = normalizeCode(params.get('participant') ?? '');
  const [sessions, setSessions] = useState<UserStudySession[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void readUserSessions()
      .then((value) => {
        if (!active) return;
        setSessions(filter ? value.filter((session) => session.participant.code === filter) : value);
      })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : 'Could not load results.');
      });
    return () => {
      active = false;
    };
  }, [filter]);

  const summary = useMemo(() => {
    const tasks = sessions.flatMap((session) => session.tasks);
    const successes = tasks.filter((task) => task.success);
    const seqScores = tasks.map((task) => task.seqScore);
    const susScores = sessions.map((session) => session.susScore);
    return {
      tasks,
      participants: sessions.length,
      successRate: tasks.length ? (successes.length / tasks.length) * 100 : null,
      meanTime: successes.length ? mean(successes.map((task) => task.elapsedMs / 1000)) : null,
      errors: tasks.length ? mean(tasks.map((task) => task.errors)) : null,
      assistance: tasks.length ? mean(tasks.map((task) => task.assistance)) : null,
      seq: seqScores.length ? mean(seqScores) : null,
      susMean: susScores.length ? mean(susScores) : null,
      susSd: susScores.length > 1 ? sd(susScores) : null,
    };
  }, [sessions]);

  const exportTasks = () => {
    const header = ['participant', 'task_id', 'title', 'started_at', 'ended_at', 'elapsed_seconds', 'outcome', 'success', 'errors', 'help_requests', 'seq', 'answer'];
    const rows = sessions.flatMap((session) =>
      session.tasks.map((task) => [
        session.participant.code,
        task.taskId,
        task.title,
        task.startedAt,
        task.endedAt,
        (task.elapsedMs / 1000).toFixed(1),
        task.outcome,
        task.success ? 'yes' : 'no',
        task.errors,
        task.assistance,
        task.seqScore,
        task.answer,
      ]),
    );
    download('user-study-tasks.csv', [header, ...rows].map((row) => row.map(csv).join(',')).join('\n'), 'text/csv');
  };

  const exportSus = () => {
    const rows = sessions.map((session) => [
      session.participant.code,
      session.completedAt,
      session.susScore.toFixed(1),
      session.susResponses.join(' '),
    ]);
    download(
      'user-study-sus.csv',
      [['participant', 'completed_at', 'sus_score', 'responses_1_to_10'], ...rows].map((row) => row.map(csv).join(',')).join('\n'),
      'text/csv',
    );
  };

  const exportComments = () => {
    const rows = sessions.map((session) => [
      session.participant.code,
      session.comments.hard,
      session.comments.good,
      session.comments.change,
    ]);
    download(
      'user-study-comments.csv',
      [['participant', 'hardest', 'good', 'change'], ...rows].map((row) => row.map(csv).join(',')).join('\n'),
      'text/csv',
    );
  };

  const exportJson = () => {
    download('user-study-sessions.json', JSON.stringify(sessions, null, 2), 'application/json');
  };

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-indigo-300">Results</p>
          <h1 className="font-display text-2xl font-semibold">Regular-user study</h1>
          <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
            <Users className="size-3.5" aria-hidden /> {summary.participants} saved session{summary.participants === 1 ? '' : 's'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={exportTasks} disabled={!sessions.length} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#2C315C] px-3 text-xs text-slate-200 disabled:opacity-40">
            <Download className="size-3.5" aria-hidden /> Tasks CSV
          </button>
          <button type="button" onClick={exportSus} disabled={!sessions.length} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#2C315C] px-3 text-xs text-slate-200 disabled:opacity-40">
            <Download className="size-3.5" aria-hidden /> SUS CSV
          </button>
          <button type="button" onClick={exportComments} disabled={!sessions.length} className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-[#2C315C] px-3 text-xs text-slate-200 disabled:opacity-40">
            <Download className="size-3.5" aria-hidden /> Comments CSV
          </button>
          <button type="button" onClick={exportJson} disabled={!sessions.length} className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-indigo-500 px-3 text-xs text-white disabled:opacity-40">
            <Download className="size-3.5" aria-hidden /> JSON
          </button>
        </div>
      </header>

      {error ? (
        <div className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-100" role="alert">
          {error}
        </div>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ['Participants', String(summary.participants)],
          ['Task success', pct(summary.successRate)],
          ['Mean time (success)', summary.meanTime === null ? '-' : `${summary.meanTime.toFixed(1)} s`],
          ['Mean errors / help', `${num(summary.errors, 2)} / ${num(summary.assistance, 2)}`],
          ['Mean SEQ (1-7)', num(summary.seq, 2)],
          ['Mean SUS (0-100)', num(summary.susMean)],
          ['SUS SD', num(summary.susSd)],
          ['Task runs', String(summary.tasks.length)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-[#23274A] bg-[#11142A] p-4">
            <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
            <p className="mt-1 font-display text-xl">{value}</p>
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h2 className="font-display text-lg font-semibold">Per participant and task</h2>
        {summary.tasks.length ? (
          <div className="overflow-x-auto rounded-xl border border-[#23274A]">
            <table className="min-w-full text-left text-xs">
              <thead className="bg-[#11142A] text-slate-400">
                <tr>
                  {['Participant', 'Task', 'Success', 'Time (s)', 'Errors', 'Help', 'SEQ', 'Answer'].map((heading) => (
                    <th key={heading} className="whitespace-nowrap px-3 py-2 font-medium">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sessions.flatMap((session) =>
                  session.tasks.map((task) => (
                    <tr key={`${session.id}-${task.id}`} className="border-t border-[#1B1F3A]">
                      <td className="px-3 py-2 font-mono">{session.participant.code}</td>
                      <td className="px-3 py-2">
                        <span className="font-mono text-indigo-300">{task.taskId}</span> {task.title}
                      </td>
                      <td className={`px-3 py-2 ${task.success ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {task.success ? 'yes' : task.outcome === 'given_up' ? 'gave up' : 'no'}
                      </td>
                      <td className="px-3 py-2 tabular-nums">{(task.elapsedMs / 1000).toFixed(1)}</td>
                      <td className="px-3 py-2 tabular-nums">{task.errors}</td>
                      <td className="px-3 py-2 tabular-nums">{task.assistance}</td>
                      <td className="px-3 py-2 tabular-nums">{task.seqScore}</td>
                      <td className="max-w-[16rem] truncate px-3 py-2 text-slate-400" title={task.answer}>
                        {task.answer || '-'}
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="rounded-xl border border-[#23274A] bg-[#11142A] p-4 text-sm text-slate-400">
            No sessions saved yet. Register a participant on /study-user and run the five tasks.
          </p>
        )}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold">SUS per participant</h2>
          <div className="overflow-x-auto rounded-xl border border-[#23274A]">
            <table className="min-w-full text-left text-xs">
              <thead className="bg-[#11142A] text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-medium">Participant</th>
                  <th className="px-3 py-2 font-medium">SUS</th>
                  <th className="px-3 py-2 font-medium">Responses</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => (
                  <tr key={session.id} className="border-t border-[#1B1F3A]">
                    <td className="px-3 py-2 font-mono">{session.participant.code}</td>
                    <td className="px-3 py-2 tabular-nums">{session.susScore.toFixed(1)}</td>
                    <td className="px-3 py-2 font-mono text-slate-400">{session.susResponses.join(' ')}</td>
                  </tr>
                ))}
                {!sessions.length ? (
                  <tr>
                    <td colSpan={3} className="px-3 py-3 text-slate-400">
                      No SUS responses yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400">Mean {num(summary.susMean)} (SD {num(summary.susSd)}), standard SUS scoring.</p>
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Comments</h2>
          <div className="overflow-x-auto rounded-xl border border-[#23274A]">
            <table className="min-w-full text-left text-xs">
              <thead className="bg-[#11142A] text-slate-400">
                <tr>
                  <th className="px-3 py-2 font-medium">Participant</th>
                  <th className="px-3 py-2 font-medium">Hardest</th>
                  <th className="px-3 py-2 font-medium">Good</th>
                  <th className="px-3 py-2 font-medium">Change</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map((session) => (
                  <tr key={session.id} className="border-t border-[#1B1F3A] align-top">
                    <td className="px-3 py-2 font-mono">{session.participant.code}</td>
                    <td className="max-w-[12rem] px-3 py-2 text-slate-300">{session.comments.hard || '-'}</td>
                    <td className="max-w-[12rem] px-3 py-2 text-slate-300">{session.comments.good || '-'}</td>
                    <td className="max-w-[12rem] px-3 py-2 text-slate-300">{session.comments.change || '-'}</td>
                  </tr>
                ))}
                {!sessions.length ? (
                  <tr>
                    <td colSpan={4} className="px-3 py-3 text-slate-400">
                      No comments yet.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
