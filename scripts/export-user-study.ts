import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

type Session = {
  id: string;
  participant: { code: string; studyYear: string; experience: string };
  completedAt: string;
  tasks: Array<{
    taskId: string;
    title: string;
    success: boolean;
    elapsedMs: number;
    errors: number;
    assistance: number;
    seqScore: number;
    answer: string;
    outcome: string;
  }>;
  susResponses: number[];
  susScore: number;
  comments: { hard: string; good: string; change: string };
  events: unknown[];
};

const outputDir = path.resolve('data-exports', 'user-study');
mkdirSync(outputDir, { recursive: true });

const db = new DatabaseSync(path.resolve('data', 'blm.db'), { readOnly: true });
const sessionRows = db.prepare('SELECT data FROM user_study_sessions ORDER BY participantCode').all() as Array<{ data: string }>;
const sessions: Session[] = sessionRows.flatMap((row) => {
  try {
    return [JSON.parse(row.data) as Session];
  } catch {
    return [];
  }
});
const events = db.prepare(
  'SELECT participantCode, sessionId, at, type, taskId, route, detail FROM user_study_events ORDER BY at',
).all() as Array<Record<string, unknown>>;
db.close();

const mean = (values: number[]) => (values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0);
const sd = (values: number[]) => {
  if (values.length < 2) return 0;
  const average = mean(values);
  return Math.sqrt(values.reduce((sum, value) => sum + (value - average) ** 2, 0) / (values.length - 1));
};
const csv = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`;
const fmt = (value: number, digits = 1) => value.toFixed(digits);

const taskRows = sessions.flatMap((session) =>
  session.tasks.map((task) => ({ code: session.participant.code, ...task })),
);

const resultsCsv = [
  ['participant', 'task_id', 'title', 'success', 'time_seconds', 'errors', 'help_requests', 'seq', 'outcome', 'answer'],
  ...taskRows.map((task) => [
    task.code,
    task.taskId,
    task.title,
    task.success ? 'yes' : 'no',
    (task.elapsedMs / 1000).toFixed(1),
    task.errors,
    task.assistance,
    task.seqScore,
    task.outcome,
    task.answer,
  ]),
]
  .map((row) => row.map(csv).join(','))
  .join('\n');
writeFileSync(path.join(outputDir, 'user-study-results.csv'), resultsCsv, 'utf8');

writeFileSync(path.join(outputDir, 'user-study-sessions.json'), JSON.stringify(sessions, null, 2), 'utf8');
writeFileSync(path.join(outputDir, 'user-study-raw-events.json'), JSON.stringify(events, null, 2), 'utf8');

const taskIds = ['U1', 'U2', 'U3', 'U4', 'U5'];
const taskSummary = taskIds.map((taskId) => {
  const runs = taskRows.filter((task) => task.taskId === taskId);
  const successes = runs.filter((task) => task.success);
  return [
    taskId,
    runs.length,
    successes.length,
    successes.length ? fmt(mean(successes.map((task) => task.elapsedMs / 1000))) : '-',
    runs.length ? fmt(mean(runs.map((task) => task.errors)), 2) : '-',
    runs.length ? fmt(mean(runs.map((task) => task.assistance)), 2) : '-',
    runs.length ? fmt(mean(runs.map((task) => task.seqScore)), 2) : '-',
  ];
});

const susScores = sessions.map((session) => session.susScore);

const lines = [
  '# Regular-user usability study — export',
  '',
  `Generated: ${new Date().toISOString()}`,
  `Sessions: ${sessions.length}`,
  '',
  '## Per participant and task',
  '',
  '| Participant | Task | Success | Time (s) | Errors | Help | SEQ | Answer |',
  '|---|---|---:|---:|---:|---:|---:|---|',
  ...taskRows.map(
    (task) =>
      `| ${task.code} | ${task.taskId} ${task.title} | ${task.success ? 'yes' : task.outcome === 'given_up' ? 'gave up' : 'no'} | ${fmt(task.elapsedMs / 1000)} | ${task.errors} | ${task.assistance} | ${task.seqScore} | ${String(task.answer || '-').replaceAll('|', '/')} |`,
  ),
  '',
  '## Task summary',
  '',
  '| Task | Runs | Success | Mean time (s, success) | Mean errors | Mean help | Mean SEQ |',
  '|---|---:|---:|---:|---:|---:|---:|',
  ...taskSummary.map((row) => `| ${row.join(' | ')} |`),
  '',
  '## SUS',
  '',
  '| Participant | SUS |',
  '|---|---:|',
  ...sessions.map((session) => `| ${session.participant.code} | ${fmt(session.susScore)} |`),
  '',
  `Mean SUS: ${susScores.length ? fmt(mean(susScores)) : '-'} (SD ${susScores.length > 1 ? fmt(sd(susScores)) : '-'})`,
  '',
  '## Comments',
  '',
  '| Participant | Hardest | Good | Change |',
  '|---|---|---|---|',
  ...sessions.map(
    (session) =>
      `| ${session.participant.code} | ${session.comments.hard.replaceAll('|', '/')} | ${session.comments.good.replaceAll('|', '/')} | ${session.comments.change.replaceAll('|', '/')} |`,
  ),
  '',
];
writeFileSync(path.join(outputDir, 'user-study-summary.md'), lines.join('\n'), 'utf8');

console.log(`Exported ${sessions.length} session(s), ${taskRows.length} task run(s), ${events.length} event(s).`);
console.log(`Files written to ${outputDir}`);
