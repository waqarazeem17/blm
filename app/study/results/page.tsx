'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { readStudySessions } from '@/lib/study/storage';
import { completionRate, mean, pairedCohensD, pairedTTest, sd, wilcoxon } from '@/lib/study/stats';
import type { StudyInterface, StudySession } from '@/lib/study/types';

const interfaces: StudyInterface[] = ['baseline', 'console'];
const label = (value: StudyInterface) => value === 'baseline' ? 'Baseline' : 'Console';
const safeMean = (values: number[]) => values.length ? mean(values) : null;
const fmt = (value: number | null, digits = 1) => value === null ? '—' : value.toFixed(digits);
const csv = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`;

function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function StudyResultsPage() {
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [limitations, setLimitations] = useState('');
  useEffect(() => {
    let active = true;
    void readStudySessions().then((value) => { if (active) setSessions(value); }).catch((error: unknown) => console.error('Could not load study results', error));
    return () => { active = false; };
  }, []);

  const results = useMemo(() => Object.fromEntries(interfaces.map((iface) => {
    const tasks = sessions.flatMap((session) => session.interfaces[iface].tasks);
    const completed = tasks.filter((task) => task.outcome === 'completed');
    const success = tasks.filter((task) => task.success);
    return [iface, {
      tasks, completed, success,
      completion: completionRate(completed.length, sessions.length * 5),
      successRate: completionRate(success.length, sessions.length * 5),
      time: safeMean(success.map((task) => task.elapsedMs / 1000)),
      errors: safeMean(tasks.map((task) => task.errors)),
      help: safeMean(tasks.map((task) => task.assistance)),
      seq: safeMean(tasks.map((task) => task.seqScore).filter((value): value is number => value !== null)),
      sus: safeMean(sessions.map((session) => session.interfaces[iface].susScore).filter((value): value is number => value !== null)),
      susSd: (() => { const values = sessions.map((session) => session.interfaces[iface].susScore).filter((value): value is number => value !== null); return values.length > 1 ? sd(values) : null; })(),
      confirmations: tasks.filter((task) => task.confirmationShown).length,
      undo: tasks.filter((task) => task.undoUsed).length,
    }];
  })) as Record<StudyInterface, { tasks: StudySession['interfaces'][StudyInterface]['tasks']; completed: StudySession['interfaces'][StudyInterface]['tasks']; success: StudySession['interfaces'][StudyInterface]['tasks']; completion: number; successRate: number; time: number | null; errors: number | null; help: number | null; seq: number | null; sus: number | null; susSd: number | null; confirmations: number; undo: number }> , [sessions]);

  const paired = useMemo(() => {
    const pairs = sessions.filter((session) => session.interfaces.baseline.susScore !== null && session.interfaces.console.susScore !== null);
    const before = pairs.map((session) => session.interfaces.baseline.susScore as number);
    const after = pairs.map((session) => session.interfaces.console.susScore as number);
    return { n: pairs.length, t: pairedTTest(before, after), d: pairedCohensD(before, after), w: wilcoxon(before, after) };
  }, [sessions]);

  const exportCsv = () => {
    const rows: unknown[][] = [['participant','interface','task','target','outcome','success','time_seconds','errors','assistance','seq','confirmation_shown','undo_used','error_notes']];
    sessions.forEach((session) => interfaces.forEach((iface) => session.interfaces[iface].tasks.forEach((task) => rows.push([session.participant.code, iface, task.taskId, task.targetId, task.outcome, task.success, (task.elapsedMs / 1000).toFixed(2), task.errors, task.assistance, task.seqScore, task.confirmationShown, task.undoUsed, task.errorNotes.join('; ')]))));
    download('blm-study-results.csv', rows.map((row) => row.map(csv).join(',')).join('\r\n'), 'text/csv');
  };
  const exportRawEvents = () => download('blm-study-raw-events.json', JSON.stringify(sessions.flatMap((session) => session.events.map((event) => ({ participant: session.participant.code, ...event }))), null, 2), 'application/json');

  const perTask = (iface: StudyInterface, taskId: string) => sessions.map((session) => session.interfaces[iface].tasks.find((task) => task.taskId === taskId)).filter((task) => task !== undefined);
  const pairedPerSession = (iface: StudyInterface, metric: 'time' | 'errors') => sessions.map((session) => {
    const values = session.interfaces[iface].tasks.filter((task) => metric === 'errors' || task.success).map((task) => metric === 'time' ? task.elapsedMs / 1000 : task.errors);
    return values.length ? mean(values) : null;
  });
  const pairedObservations = (metric: 'time' | 'errors') => {
    const baseline = pairedPerSession('baseline', metric);
    const consoleValues = pairedPerSession('console', metric);
    const pairs = baseline.flatMap((value, index) => value === null || consoleValues[index] === null ? [] : [{ before: value, after: consoleValues[index] as number }]);
    return { pairs, test: pairedTTest(pairs.map((pair) => pair.before), pairs.map((pair) => pair.after)), d: pairedCohensD(pairs.map((pair) => pair.before), pairs.map((pair) => pair.after)), ranks: wilcoxon(pairs.map((pair) => pair.before), pairs.map((pair) => pair.after)) };
  };

  const exportMarkdown = () => {
    const lines = ['# BlackLine Matrix usability study results', '', `Participants with saved sessions: ${sessions.length}`, '', '| Measure | Baseline | Console |', '|---|---:|---:|'];
    for (const [name, key, digits] of [['Task success (%)','successRate',1], ['Mean successful task time (s)','time',1], ['Mean errors per task','errors',2], ['Mean assistance requests per task','help',2], ['Mean SEQ (1–7)','seq',2], ['Mean SUS (0–100)','sus',1]] as const) lines.push(`| ${name} | ${fmt(results.baseline[key], digits)} | ${fmt(results.console[key], digits)} |`);
    lines.push('', `Paired SUS comparison: n=${paired.n}; paired t=${paired.t.t.toFixed(3)}, df=${paired.t.df}, p=${paired.t.p.toFixed(4)}; Cohen's dz=${paired.d.toFixed(3)}; Wilcoxon W=${paired.w.W.toFixed(2)}, p=${paired.w.p.toFixed(4)}.`, '', '## Limitations', limitations.trim() || 'No limitations have been entered yet.', '', 'Participant comments are available in the session JSON export.');
    download('blm-study-summary.md', lines.join('\n'), 'text/markdown');
  };

  const measures: Array<[string, (iface: StudyInterface) => string]> = [
    ['Task completion', (iface) => `${results[iface].completion}%`],
    ['Task success', (iface) => `${results[iface].successRate}%`],
    ['Mean time on successful tasks', (iface) => `${fmt(results[iface].time)} s`],
    ['Mean errors per task', (iface) => fmt(results[iface].errors, 2)],
    ['Mean assistance requests per task', (iface) => fmt(results[iface].help, 2)],
    ['Mean SEQ (1–7)', (iface) => fmt(results[iface].seq, 2)],
    ['Mean SUS (0–100)', (iface) => `${fmt(results[iface].sus)}${results[iface].susSd === null ? '' : ` ± ${fmt(results[iface].susSd)}`}`],
    ['Confirmations shown', (iface) => String(results[iface].confirmations)],
    ['Undo actions used', (iface) => String(results[iface].undo)],
  ];

  return <div className="space-y-6">
    <header><p className="text-xs font-semibold uppercase tracking-[.15em] text-indigo-300">Collected data</p><h1 className="mt-1 font-display text-2xl font-bold">Study results</h1><p className="mt-2 text-sm text-slate-400">Descriptive results use saved participant sessions only. Task completion and success are reported separately.</p></header>
    {sessions.length < 5 && <p className="rounded-xl border border-amber-400/20 bg-amber-500/[.05] p-4 text-sm text-amber-100">Small sample: {sessions.length} saved session{sessions.length === 1 ? '' : 's'}. Treat summaries and significance tests as exploratory; do not generalize from fewer than five participants.</p>}
    <section className="overflow-x-auto rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">Quantitative summary</h2><p className="mt-1 text-xs text-slate-400">Participants: {sessions.length}; each condition has up to five tasks.</p></div><div className="flex flex-wrap gap-2"><button type="button" disabled={!sessions.length} onClick={exportCsv} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs disabled:opacity-40"><Download className="mr-2 inline size-4"/>Export task CSV</button><button type="button" disabled={!sessions.length} onClick={exportRawEvents} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs disabled:opacity-40">Raw events JSON</button><button type="button" disabled={!sessions.length} onClick={exportMarkdown} className="min-h-11 rounded-lg border border-[#343958] px-3 text-xs disabled:opacity-40">Export report</button></div></div>
      {sessions.length ? <table className="w-full min-w-[600px] text-left text-sm"><thead className="text-xs text-slate-400"><tr><th scope="col" className="px-3 py-2">Measure</th>{interfaces.map((iface) => <th scope="col" key={iface} className="px-3 py-2">{label(iface)}</th>)}</tr></thead><tbody>{measures.map(([name, value]) => <tr key={name} className="border-t border-[#23274A]"><th scope="row" className="px-3 py-3 font-medium">{name}</th>{interfaces.map((iface) => <td key={iface} className="px-3 py-3">{value(iface)}</td>)}</tr>)}</tbody></table> : <div className="rounded-xl border border-dashed border-[#343958] p-8 text-center"><p className="text-sm font-medium">No results yet</p><p className="mt-1 text-xs text-slate-500">Complete and save a participant session to populate this dashboard. No sample values are generated.</p></div>}
    </section>
    {sessions.length > 0 && <>
      <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Paired SUS analysis</h2><p className="mt-2 text-sm text-slate-300">Complete pairs: {paired.n}. Console minus baseline mean difference: {paired.n ? fmt(mean(sessions.filter((s) => s.interfaces.baseline.susScore !== null && s.interfaces.console.susScore !== null).map((s) => (s.interfaces.console.susScore as number) - (s.interfaces.baseline.susScore as number))), 2) : '—'}.</p><div className="mt-3 grid gap-3 sm:grid-cols-3"><p className="rounded-xl bg-[#0F1223] p-3 text-xs">Paired t({paired.t.df}) = {paired.t.t.toFixed(3)}, p = {paired.t.p.toFixed(4)}{paired.t.significant ? ' (p &lt; .05)' : ''}</p><p className="rounded-xl bg-[#0F1223] p-3 text-xs">Wilcoxon signed-rank W = {paired.w.W.toFixed(2)}, n = {paired.w.n}, p = {paired.w.p.toFixed(4)}</p><p className="rounded-xl bg-[#0F1223] p-3 text-xs">Paired Cohen&apos;s dz = {paired.d.toFixed(3)}</p></div><p className="mt-3 text-xs text-slate-500">Two-sided tests; Wilcoxon uses exact sign enumeration through n=20 and a normal approximation above that. Statistical results are exploratory and do not establish causality.</p></section>
      <section className="overflow-x-auto rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Task-level results</h2><p className="mt-1 text-xs text-slate-400">Completion means the participant finished the task, including a failed success check. Time is summarized for successful tasks only.</p><table className="mt-4 w-full min-w-[760px] text-left text-xs"><thead className="text-slate-400"><tr><th scope="col" className="px-3 py-2">Task</th><th scope="col" className="px-3 py-2">Interface</th><th scope="col" className="px-3 py-2">Completion</th><th scope="col" className="px-3 py-2">Success</th><th scope="col" className="px-3 py-2">Mean time ± SD (s)</th><th scope="col" className="px-3 py-2">Mean errors</th><th scope="col" className="px-3 py-2">Mean help</th><th scope="col" className="px-3 py-2">Mean SEQ</th></tr></thead><tbody>{['T1','T2','T3','T4','T5'].flatMap((taskId) => interfaces.map((iface) => { const rows = perTask(iface, taskId); const completedRows = rows.filter((task) => task.outcome === 'completed'); const successful = rows.filter((task) => task.success); const times = successful.map((task) => task.elapsedMs / 1000); const errors = rows.map((task) => task.errors); const help = rows.map((task) => task.assistance); const seqValues = rows.map((task) => task.seqScore).filter((value): value is number => value !== null); return <tr key={`${taskId}-${iface}`} className="border-t border-[#23274A]"><th scope="row" className="px-3 py-3">{taskId}</th><td className="px-3 py-3">{label(iface)}</td><td className="px-3 py-3">{completionRate(completedRows.length, sessions.length)}% ({completedRows.length}/{sessions.length})</td><td className="px-3 py-3">{completionRate(successful.length, sessions.length)}% ({successful.length}/{sessions.length})</td><td className="px-3 py-3">{times.length ? `${fmt(mean(times))} ± ${times.length > 1 ? fmt(sd(times)) : '—'}` : '—'}</td><td className="px-3 py-3">{fmt(safeMean(errors), 2)}</td><td className="px-3 py-3">{fmt(safeMean(help), 2)}</td><td className="px-3 py-3">{fmt(safeMean(seqValues), 2)}</td></tr>;}))}</tbody></table></section>
      <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Paired time and error comparisons</h2><p className="mt-1 text-xs text-slate-400">Per participant means are compared across the two interfaces. Time uses successful tasks only; errors use all recorded tasks.</p><div className="mt-4 grid gap-3 sm:grid-cols-2">{(['time','errors'] as const).map((metric) => { const analysis = pairedObservations(metric); return <article key={metric} className="rounded-xl bg-[#0F1223] p-4"><h3 className="text-sm font-semibold">{metric === 'time' ? 'Successful task time (seconds)' : 'Errors per task'}</h3><p className="mt-2 text-xs">Paired N = {analysis.pairs.length}; paired t({analysis.test.df}) = {analysis.test.t.toFixed(3)}, p = {analysis.test.p.toFixed(4)}; Wilcoxon W = {analysis.ranks.W.toFixed(2)}, p = {analysis.ranks.p.toFixed(4)}; Cohen&apos;s dz = {analysis.d.toFixed(3)}.</p></article>;})}</div></section>
      <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Answers to Task 5 a–e (from collected data)</h2><div className="mt-3 space-y-2 text-sm">{(['T1','T2','T3','T4','T5'] as const).map((taskId, index) => { const b = perTask('baseline', taskId); const c = perTask('console', taskId); const bDone = b.filter((task) => task.outcome === 'completed').length; const cDone = c.filter((task) => task.outcome === 'completed').length; const bSuccess = b.filter((task) => task.success).length; const cSuccess = c.filter((task) => task.success).length; const bTime = b.filter((task) => task.success).map((task) => task.elapsedMs / 1000); const cTime = c.filter((task) => task.success).map((task) => task.elapsedMs / 1000); const statement = index === 0 ? `Improved task completion: ${bDone}/${sessions.length} baseline vs ${cDone}/${sessions.length} console completions (${bSuccess} vs ${cSuccess} verified successes).` : index === 1 ? `Reduced completion time: ${bTime.length ? `${fmt(mean(bTime))} s` : 'no successful baseline timings'} baseline vs ${cTime.length ? `${fmt(mean(cTime))} s` : 'no successful console timings'} console.` : index === 2 ? `Reduced errors: ${fmt(safeMean(b.map((task) => task.errors)),2)} baseline vs ${fmt(safeMean(c.map((task) => task.errors)),2)} console errors per recorded run.` : index === 3 ? `Improved satisfaction (SUS): ${fmt(sessions.map((session) => session.interfaces.baseline.susScore).filter((value): value is number => value !== null).length ? mean(sessions.map((session) => session.interfaces.baseline.susScore).filter((value): value is number => value !== null)) : null)} baseline vs ${fmt(sessions.map((session) => session.interfaces.console.susScore).filter((value): value is number => value !== null).length ? mean(sessions.map((session) => session.interfaces.console.susScore).filter((value): value is number => value !== null)) : null)} console.` : `Preference counts: ${interfaces.map((iface) => `${label(iface)} ${sessions.filter((session) => session.preferredInterface === iface).length}`).join('; ')}; no preference ${sessions.filter((session) => session.preferredInterface === 'no-preference').length}.`; return <p key={taskId} className="rounded-lg bg-[#0F1223] p-3"><span className="font-semibold">{String.fromCharCode(97 + index)}.</span> {sessions.length ? statement : 'No participant data collected.'}</p>;})}</div></section>
      <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Qualitative responses</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{sessions.map((session) => <article key={session.id} className="rounded-xl border border-[#292D48] p-4 text-xs"><h3 className="font-semibold">{session.participant.code}</h3><p className="mt-2"><span className="text-slate-500">Preferred:</span> {session.preferredInterface || 'Not answered'}</p><p className="mt-1"><span className="text-slate-500">Easiest:</span> {session.easiestPart || 'Not answered'}</p><p className="mt-1"><span className="text-slate-500">Hardest:</span> {session.hardestPart || 'Not answered'}</p><p className="mt-1"><span className="text-slate-500">Confusing labels:</span> {session.confusingLabels || 'Not answered'}</p><p className="mt-1"><span className="text-slate-500">Suggestions:</span> {session.suggestions || 'Not answered'}</p></article>)}</div></section>
      <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><label className="block text-sm font-semibold" htmlFor="limitations">Study limitations and analyst notes</label><p className="mt-1 text-xs text-slate-400">This note is included in the Markdown report. It is not participant data.</p><textarea id="limitations" value={limitations} onChange={(event) => setLimitations(event.target.value)} rows={4} className="mt-3 w-full rounded-lg border border-[#343958] bg-[#0F1223] p-3 text-sm" placeholder="Record limitations that apply to your actual study."/></section>
    </>}
  </div>;
}
