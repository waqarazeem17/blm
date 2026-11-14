'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Download, Upload } from 'lucide-react';
import { STUDY_TASKS } from '@/lib/study/tasks';
import { readHeuristicData, saveHeuristicData } from '@/lib/study/storage';
import type { HeuristicChange, HeuristicEvaluator, HeuristicIssue, StudyInterface } from '@/lib/study/types';

const heuristics = [
  'Visibility of system status', 'Match between system and real world', 'User control and freedom', 'Consistency and standards', 'Error prevention', 'Recognition rather than recall', 'Flexibility and efficiency of use', 'Aesthetic and minimalist design', 'Help users recognize, diagnose and recover from errors', 'Help and documentation',
];
const severityLabels = ['0 - Not a usability problem', '1 - Cosmetic', '2 - Minor', '3 - Major', '4 - Catastrophic'];
const csv = (value: unknown) => `"${String(value ?? '').replaceAll('"','""')}"`;

function exportCsv(name: string, rows: unknown[][]) {
  const anchor = document.createElement('a');
  anchor.href = URL.createObjectURL(new Blob([rows.map((row) => row.map(csv).join(',')).join('\r\n')], { type: 'text/csv' }));
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(anchor.href);
}

export default function HeuristicEvaluator() {
  const [evaluators, setEvaluators] = useState<HeuristicEvaluator[]>([]);
  const [issues, setIssues] = useState<HeuristicIssue[]>([]);
  const [changes, setChanges] = useState<HeuristicChange[]>([]);
  const [evaluatorForm, setEvaluatorForm] = useState({ name: '', role: '', expertise: '' });
  const [issueForm, setIssueForm] = useState({ evaluatorId: '', interface: 'baseline' as StudyInterface, screen: '', heuristic: heuristics[0], description: '', severity: 2 as 0 | 1 | 2 | 3 | 4, proposedFix: '', status: 'open' as HeuristicIssue['status'] });
  const [screenshot, setScreenshot] = useState('');
  const [screenshotName, setScreenshotName] = useState('');
  const [issueError, setIssueError] = useState('');
  const [changeForm, setChangeForm] = useState({ issueId: '', modification: '', date: new Date().toISOString().slice(0,10), reevaluated: false });
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    void readHeuristicData().then((data) => { if (active) { setEvaluators(data.evaluators); setIssues(data.issues); setChanges(data.changes); setLoaded(true); } })
      .catch((error: unknown) => { if (active) { setIssueError(error instanceof Error ? error.message : 'Could not load evaluation data.'); setLoaded(true); } });
    return () => { active = false; };
  }, []);

  const addEvaluator = (event: React.FormEvent) => {
    event.preventDefault();
    if (!evaluatorForm.name.trim() || !evaluatorForm.role.trim() || !evaluatorForm.expertise.trim()) return;
    const next = [...evaluators, { id: `EV${String(evaluators.length + 1).padStart(2,'0')}`, ...evaluatorForm }];
    setEvaluators(next);
    void saveHeuristicData({ evaluators: next, issues, changes }).catch((error: unknown) => setIssueError(error instanceof Error ? error.message : 'Could not save evaluator.'));
    setIssueForm((current) => ({ ...current, evaluatorId: current.evaluatorId || next[0].id }));
    setEvaluatorForm({ name: '', role: '', expertise: '' });
  };

  const readScreenshot = (file?: File) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { setIssueError('Screenshot must be 3 MB or smaller.'); return; }
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === 'string') { setScreenshot(reader.result); setScreenshotName(file.name); setIssueError(''); } };
    reader.onerror = () => setIssueError('Could not read that screenshot file.');
    reader.readAsDataURL(file);
  };

  const addIssue = (event: React.FormEvent) => {
    event.preventDefault();
    if (!issueForm.evaluatorId || !issueForm.screen.trim() || !issueForm.description.trim() || !issueForm.proposedFix.trim()) { setIssueError('Choose an evaluator and complete screen, issue, and proposed fix.'); return; }
    const issue: HeuristicIssue = { id: `HE${String(Date.now()).slice(-7)}`, ...issueForm, screenshotDataUrl: screenshot || undefined, createdAt: new Date().toISOString() };
    const next = [issue, ...issues];
    setIssues(next);
    void saveHeuristicData({ evaluators, issues: next, changes }).catch((error: unknown) => setIssueError(error instanceof Error ? error.message : 'Could not save issue.'));
    setIssueForm((current) => ({ ...current, screen: '', description: '', proposedFix: '' }));
    setScreenshot('');
    setScreenshotName('');
    setIssueError('Issue saved locally.');
  };

  const addChange = (event: React.FormEvent) => {
    event.preventDefault();
    if (!changeForm.issueId || !changeForm.modification.trim()) return;
    const change: HeuristicChange = { id: `CH${Date.now()}`, ...changeForm };
    const next = [...changes, change];
    setChanges(next);
    void saveHeuristicData({ evaluators, issues, changes: next }).catch((error: unknown) => setIssueError(error instanceof Error ? error.message : 'Could not save change log.'));
    setChangeForm((current) => ({ ...current, modification: '', reevaluated: false }));
  };

  const severityCounts = [0,1,2,3,4].map((severity) => ({ severity, count: issues.filter((issue) => issue.severity === severity).length }));

  return <div className="space-y-6">
    {!loaded && <p role="status" className="text-xs text-slate-400">Loading saved evaluator data…</p>}
    <section><p className="mb-1 text-xs font-semibold uppercase tracking-[.15em] text-indigo-300">Expert review</p><h1 className="font-display text-2xl font-bold">Heuristic evaluation</h1><p className="mt-2 text-sm text-slate-400">Records are created only from evaluator input. No example findings are preloaded.</p></section>

    <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Evaluator register</h2><form onSubmit={addEvaluator} className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_1.3fr_auto]"><label className="text-xs text-slate-300">Name<input value={evaluatorForm.name} onChange={(event) => setEvaluatorForm({ ...evaluatorForm, name: event.target.value })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><label className="text-xs text-slate-300">Role<input value={evaluatorForm.role} onChange={(event) => setEvaluatorForm({ ...evaluatorForm, role: event.target.value })} placeholder="HCI student" className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><label className="text-xs text-slate-300">Expertise<input value={evaluatorForm.expertise} onChange={(event) => setEvaluatorForm({ ...evaluatorForm, expertise: event.target.value })} placeholder="Usability evaluation experience" className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><button type="submit" className="mt-4 min-h-11 rounded-lg bg-indigo-500 px-4 text-xs font-semibold">Add evaluator</button></form><div className="mt-4 flex flex-wrap gap-2">{evaluators.map((evaluator) => <span key={evaluator.id} className="rounded-lg border border-[#343958] px-3 py-2 text-xs">{evaluator.id} · {evaluator.name} · {evaluator.role} · {evaluator.expertise}</span>)}</div></section>

    <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">Record an issue</h2><p className="mt-1 text-xs text-slate-400">Use severity 0 (not a problem) through 4 (catastrophic).</p></div><button type="button" disabled={!issues.length} onClick={() => exportCsv('heuristic-issues.csv', [['issue_id','evaluator_id','interface','screen','heuristic','description','severity','proposed_fix','status','created_at'], ...issues.map((issue) => [issue.id,issue.evaluatorId,issue.interface,issue.screen,issue.heuristic,issue.description,issue.severity,issue.proposedFix,issue.status,issue.createdAt])])} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#343958] px-3 text-xs disabled:opacity-40"><Download className="size-4"/>Export issues CSV</button></div>
      <form onSubmit={addIssue} className="mt-4 grid gap-4 sm:grid-cols-2"><label className="text-xs text-slate-300">Evaluator<select value={issueForm.evaluatorId} onChange={(event) => setIssueForm({ ...issueForm, evaluatorId: event.target.value })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"><option value="">Choose evaluator</option>{evaluators.map((evaluator) => <option key={evaluator.id} value={evaluator.id}>{evaluator.id} · {evaluator.name}</option>)}</select></label><label className="text-xs text-slate-300">Interface<select value={issueForm.interface} onChange={(event) => setIssueForm({ ...issueForm, interface: event.target.value as StudyInterface })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"><option value="baseline">Baseline</option><option value="console">Console</option></select></label><label className="text-xs text-slate-300">Screen<input value={issueForm.screen} onChange={(event) => setIssueForm({ ...issueForm, screen: event.target.value })} placeholder="Users, analytics, palette..." className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><label className="text-xs text-slate-300">Nielsen heuristic<select value={issueForm.heuristic} onChange={(event) => setIssueForm({ ...issueForm, heuristic: event.target.value })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm">{heuristics.map((heuristic) => <option key={heuristic}>{heuristic}</option>)}</select></label><label className="text-xs text-slate-300 sm:col-span-2">Issue description<textarea value={issueForm.description} onChange={(event) => setIssueForm({ ...issueForm, description: event.target.value })} rows={3} className="mt-1 w-full rounded-lg border border-[#343958] bg-[#0F1223] p-3 text-sm"/></label><label className="text-xs text-slate-300">Severity<select value={issueForm.severity} onChange={(event) => setIssueForm({ ...issueForm, severity: Number(event.target.value) as HeuristicIssue['severity'] })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm">{severityLabels.map((label,value) => <option key={value} value={value}>{label}</option>)}</select></label><label className="text-xs text-slate-300">Status<select value={issueForm.status} onChange={(event) => setIssueForm({ ...issueForm, status: event.target.value as HeuristicIssue['status'] })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"><option value="open">Open</option><option value="in-progress">In progress</option><option value="resolved">Resolved</option></select></label><label className="text-xs text-slate-300 sm:col-span-2">Proposed fix<textarea value={issueForm.proposedFix} onChange={(event) => setIssueForm({ ...issueForm, proposedFix: event.target.value })} rows={2} className="mt-1 w-full rounded-lg border border-[#343958] bg-[#0F1223] p-3 text-sm"/></label><label className="flex min-h-11 items-center gap-2 text-xs text-slate-300 sm:col-span-2"><input type="file" accept="image/*" onChange={(event) => readScreenshot(event.target.files?.[0])} className="max-w-full text-xs"/><Upload className="size-4"/>{screenshotName || 'Optional screenshot (stored as a local data URL, max 3 MB)'}</label>{issueError && <p role="status" className="text-xs text-indigo-200 sm:col-span-2">{issueError}</p>}<button type="submit" disabled={!evaluators.length} className="min-h-11 justify-self-start rounded-lg bg-indigo-500 px-4 text-xs font-semibold disabled:opacity-40">Save issue</button></form>
    </section>

    <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Task scenarios</h2><div className="mt-3 grid gap-2 sm:grid-cols-2">{STUDY_TASKS.map((task) => <div key={task.id} className="rounded-xl border border-[#292D48] p-3"><span className="mr-2 font-mono text-xs text-indigo-200">{task.id}</span><span className="text-xs text-slate-300">{task.prompt}</span></div>)}</div></section>

    <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-semibold">Issues by heuristic and severity</h2><p className="mt-1 text-xs text-slate-400">Counts summarize saved evaluator submissions.</p></div><button type="button" disabled={!changes.length} onClick={() => exportCsv('heuristic-change-log.csv', [['issue_id','modification','date','reevaluated'], ...changes.map((change) => [change.issueId,change.modification,change.date,change.reevaluated])])} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#343958] px-3 text-xs disabled:opacity-40"><Download className="size-4"/>Export change log CSV</button></div><div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.2fr]"><div className="space-y-2">{heuristics.map((heuristic) => <div key={heuristic} className="flex items-center justify-between rounded-lg bg-[#0F1223] px-3 py-2 text-xs"><span>{heuristic}</span><span className="font-mono text-indigo-200">{issues.filter((issue) => issue.heuristic === heuristic).length}</span></div>)}</div><div className="grid grid-cols-5 gap-2">{severityCounts.map(({severity,count}) => <div key={severity} className="rounded-xl border border-[#292D48] p-3 text-center"><div className="font-display text-xl font-semibold">{count}</div><div className="mt-1 text-xs text-slate-400">Severity {severity}</div></div>)}</div></div></section>

    <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Change log</h2><form onSubmit={addChange} className="mt-4 grid gap-3 sm:grid-cols-[1fr_2fr_1fr_1fr_auto]"><label className="text-xs text-slate-300">Issue<select value={changeForm.issueId} onChange={(event) => setChangeForm({ ...changeForm, issueId: event.target.value })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-2 text-xs"><option value="">Select</option>{issues.map((issue) => <option key={issue.id} value={issue.id}>{issue.id}</option>)}</select></label><label className="text-xs text-slate-300">Prototype change<input value={changeForm.modification} onChange={(event) => setChangeForm({ ...changeForm, modification: event.target.value })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-3 text-sm"/></label><label className="text-xs text-slate-300">Date<input type="date" value={changeForm.date} onChange={(event) => setChangeForm({ ...changeForm, date: event.target.value })} className="mt-1 min-h-11 w-full rounded-lg border border-[#343958] bg-[#0F1223] px-2 text-xs"/></label><label className="flex min-h-11 items-center gap-2 pt-4 text-xs text-slate-300"><input type="checkbox" checked={changeForm.reevaluated} onChange={(event) => setChangeForm({ ...changeForm, reevaluated: event.target.checked })} className="size-4 accent-indigo-400"/>Re-evaluated</label><button type="submit" disabled={!issues.length} className="mt-4 min-h-11 rounded-lg bg-indigo-500 px-4 text-xs font-semibold disabled:opacity-40">Add</button></form><div className="mt-4 overflow-x-auto"><table className="w-full min-w-[520px] text-left text-xs"><thead className="text-slate-400"><tr><th scope="col" className="px-3 py-2">Issue</th><th scope="col" className="px-3 py-2">Modification</th><th scope="col" className="px-3 py-2">Date</th><th scope="col" className="px-3 py-2">Re-evaluated</th></tr></thead><tbody>{changes.map((change) => <tr key={change.id} className="border-t border-[#23274A]"><td className="px-3 py-2">{change.issueId}</td><td className="px-3 py-2">{change.modification}</td><td className="px-3 py-2">{change.date}</td><td className="px-3 py-2">{change.reevaluated ? 'Yes' : 'No'}</td></tr>)}</tbody></table>{changes.length === 0 && <p className="py-5 text-center text-xs text-slate-500">No prototype changes recorded.</p>}</div></section>

    <section className="rounded-2xl border border-[#23274A] bg-[#12152A] p-5"><h2 className="font-semibold">Saved evaluator findings ({issues.length})</h2><div className="mt-4 space-y-3">{issues.map((issue) => <article key={issue.id} className="rounded-xl border border-[#292D48] p-4"><div className="flex flex-wrap items-start justify-between gap-2"><div><span className="font-mono text-xs text-indigo-200">{issue.id}</span><span className="ml-2 text-xs text-slate-400">{issue.interface} · {issue.screen} · {issue.heuristic}</span></div><span className="rounded-lg bg-amber-500/10 px-2 py-1 text-xs text-amber-100">Severity {issue.severity}</span></div><p className="mt-3 text-sm">{issue.description}</p><p className="mt-2 text-xs text-slate-400">Proposed fix: {issue.proposedFix}</p><p className="mt-1 text-xs text-slate-500">{issue.status} · Evaluator {issue.evaluatorId}</p>{issue.screenshotDataUrl && <Image unoptimized src={issue.screenshotDataUrl} alt={`Evaluator screenshot for ${issue.id}`} width={700} height={400} className="mt-3 max-h-56 rounded-lg border border-[#343958] object-contain"/>}</article>)}</div>{issues.length === 0 && <p className="mt-4 rounded-xl border border-dashed border-[#343958] p-8 text-center text-xs text-slate-500">No heuristic issues recorded.</p>}</section>
  </div>;
}
