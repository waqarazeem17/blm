'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { BookOpenCheck, ClipboardList, Download, FileText, RotateCcw, UsersRound } from 'lucide-react';
import { useAdminStore } from '@/lib/store/adminStore';
import { mergeStudySessions, readStudySessions, STUDY_DATABASE_LOCATION } from '@/lib/study/storage';
import type { StudySession } from '@/lib/study/types';

function download(name: string, content: string, type: string) {
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(new Blob([content], { type }));
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}

const csv = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`;

export default function StudyHomePage() {
  const { resetToSeed } = useAdminStore();
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [notice, setNotice] = useState('');

  useEffect(() => { let active = true; void readStudySessions().then((value) => { if (active) setSessions(value); }).catch((error: unknown) => { if (active) setNotice(error instanceof Error ? error.message : 'Could not load study data.'); }); return () => { active = false; }; }, []);

  const importFile = async (file?: File) => {
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const incoming = Array.isArray(parsed) ? parsed : typeof parsed === 'object' && parsed !== null && 'sessions' in parsed ? (parsed as { sessions: unknown }).sessions : null;
      if (!Array.isArray(incoming) || incoming.some((session) => !session || typeof session !== 'object' || !('id' in session) || !('participant' in session))) {
        setNotice('Import failed: choose a BLM study-session JSON export.');
        return;
      }
      const result = await mergeStudySessions(incoming as StudySession[]);
      setSessions(result.sessions);
      setNotice(`Imported ${result.added} new session${result.added === 1 ? '' : 's'}.`);
    } catch {
      setNotice('Import failed: the file is not valid JSON.');
    }
  };

  const exportJSON = () => download('blm-study-sessions.json', JSON.stringify({ sessions }, null, 2), 'application/json');
  const exportCSV = () => {
    const rows: unknown[][] = [['participant', 'interface', 'task', 'target', 'success', 'time_ms', 'errors', 'assistance', 'seq', 'sus', 'preference', 'confirmation', 'undo']];
    sessions.forEach((session) => {
      (['baseline', 'console'] as const).forEach((iface) => session.interfaces[iface].tasks.forEach((task) => rows.push([session.participant.code, iface, task.taskId, task.targetId, task.success, task.elapsedMs, task.errors, task.assistance, task.seqScore, session.interfaces[iface].susScore, session.preferredInterface, task.confirmationShown, task.undoUsed])));
    });
    download('blm-study-task-results.csv', rows.map((row) => row.map(csv).join(',')).join('\r\n'), 'text/csv');
  };
  const exportEvents = () => download('blm-study-raw-events.json', JSON.stringify(sessions.flatMap((session) => session.events.map((event) => ({ participant: session.participant.code, ...event }))), null, 2), 'application/json');

  const resetDemo = () => {
    if (!window.confirm('Reset shared demo accounts and health status to the seed? Study sessions will be kept.')) return;
    resetToSeed();
    setNotice('Demo data has been reset to the seed. Saved participant sessions were kept.');
  };

  return <div className="space-y-6">
    <section><p className="mb-1 text-xs font-semibold uppercase tracking-[.15em] text-indigo-300">Study tools</p><h1 className="font-display text-2xl font-bold">Usability study toolkit</h1><p className="mt-2 max-w-3xl text-sm text-slate-400">Run sessions against the same seed in both interfaces, record real participant responses, and review only data collected by this app. Results start empty.</p></section>
    <section className="grid gap-3 md:grid-cols-3">{[
      { href: '/study/session', title: 'Participant session', text: 'Consent, counterbalanced tasks, timing, SEQ, SUS, interview, and exports.', icon: UsersRound },
      { href: '/study/heuristic', title: 'Heuristic evaluation', text: 'Record evaluator findings, severity, evidence and follow-up changes.', icon: ClipboardList },
      { href: '/study/results', title: 'Results dashboard', text: 'Analyze collected sessions and export report tables.', icon: BookOpenCheck },
    ].map(({ href, title, text, icon: Icon }) => <Link key={href} href={href} className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5 hover:border-indigo-400/40"><Icon className="size-5 text-indigo-300"/><h2 className="mt-4 font-semibold">{title}</h2><p className="mt-2 text-xs leading-relaxed text-slate-400">{text}</p><span className="mt-4 inline-block text-xs font-semibold text-indigo-200">Open tool</span></Link>)}</section>

    <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><div className="flex flex-wrap items-start justify-between gap-4"><div><h2 className="font-semibold">Participant data</h2><p className="mt-1 text-xs text-slate-400">Saved locally in <code>{STUDY_DATABASE_LOCATION}</code>. No demo participant rows are included.</p></div><div className="flex flex-wrap gap-2"><button type="button" disabled={!sessions.length} onClick={exportJSON} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#343958] px-3 text-xs disabled:opacity-40"><Download className="size-4"/>Export JSON</button><button type="button" disabled={!sessions.length} onClick={exportCSV} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#343958] px-3 text-xs disabled:opacity-40"><FileText className="size-4"/>Export CSV</button><button type="button" disabled={!sessions.length} onClick={exportEvents} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#343958] px-3 text-xs disabled:opacity-40">Raw events</button><label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-[#343958] px-3 text-xs"><input type="file" accept="application/json,.json" className="sr-only" onChange={(event) => { void importFile(event.target.files?.[0]); event.currentTarget.value = ''; }}/><Download className="size-4 rotate-180"/>Import sessions</label></div></div>
      {notice && <p role="status" className="mt-4 rounded-lg bg-[#0F1223] px-3 py-2 text-xs text-indigo-200">{notice}</p>}
      {sessions.length === 0 ? <div className="mt-5 rounded-xl border border-dashed border-[#343958] p-8 text-center"><UsersRound className="mx-auto size-6 text-slate-500"/><p className="mt-3 text-sm font-medium">No participant sessions recorded</p><p className="mt-1 text-xs text-slate-500">Start a session after consent. Data appears here only after the session is completed and saved.</p></div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="text-xs text-slate-400"><tr><th scope="col" className="px-3 py-2">Participant</th><th scope="col" className="px-3 py-2">Completed</th><th scope="col" className="px-3 py-2">Baseline SUS</th><th scope="col" className="px-3 py-2">Console SUS</th><th scope="col" className="px-3 py-2">Tasks</th></tr></thead><tbody>{sessions.map((session) => <tr key={session.id} className="border-t border-[#23274A]"><th scope="row" className="px-3 py-3 font-medium">{session.participant.code}</th><td className="px-3 py-3 text-xs text-slate-400">{new Date(session.completedAt).toLocaleDateString()}</td><td className="px-3 py-3">{session.interfaces.baseline.susScore ?? '—'}</td><td className="px-3 py-3">{session.interfaces.console.susScore ?? '—'}</td><td className="px-3 py-3 text-xs">{session.interfaces.baseline.tasks.length + session.interfaces.console.tasks.length}/10</td></tr>)}</tbody></table></div>}
    </section>

    <section className="rounded-2xl border border-amber-400/15 bg-amber-500/[.04] p-5"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-semibold">Shared demo data controls</h2><p className="mt-1 text-xs text-slate-400">Restore the 53-user and trade seed before a demonstration. This never changes saved study sessions.</p></div><button type="button" onClick={resetDemo} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-amber-400/20 px-4 text-xs text-amber-100"><RotateCcw className="size-4"/>Reset demo data</button></div></section>
  </div>;
}
