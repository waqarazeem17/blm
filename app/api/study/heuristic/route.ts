import { NextResponse } from 'next/server';
import { sqlite } from '@/lib/db';
import type { HeuristicChange, HeuristicEvaluator, HeuristicIssue } from '@/lib/study/types';

export const runtime = 'nodejs';

function readRows<T>(table: string): T[] {
  const rows = sqlite.prepare(`SELECT data FROM ${table}`).all() as Array<{data:string}>;
  return rows.flatMap((row) => { try { return [JSON.parse(row.data) as T]; } catch { return []; } });
}

export async function GET() {
  return NextResponse.json({ evaluators: readRows<HeuristicEvaluator>('heuristic_evaluators'), issues: readRows<HeuristicIssue>('heuristic_issues'), changes: readRows<HeuristicChange>('heuristic_changes') });
}

export async function POST(request: Request) {
  let body: { evaluators?: HeuristicEvaluator[]; issues?: HeuristicIssue[]; changes?: HeuristicChange[] };
  try { body = await request.json() as typeof body; } catch { return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 }); }
  if (!Array.isArray(body.evaluators) || !Array.isArray(body.issues) || !Array.isArray(body.changes)) return NextResponse.json({ error: 'Expected evaluator, issue and change arrays.' }, { status: 400 });
  sqlite.exec('BEGIN IMMEDIATE');
  try {
    const replace = (table: string, records: Array<{id:string}>) => {
      sqlite.exec(`DELETE FROM ${table}`);
      const insert = sqlite.prepare(`INSERT INTO ${table} (id,data) VALUES (?,?)`);
      records.forEach((record) => insert.run(record.id, JSON.stringify(record)));
    };
    replace('heuristic_evaluators', body.evaluators);
    replace('heuristic_issues', body.issues);
    replace('heuristic_changes', body.changes);
    sqlite.exec('COMMIT');
    return NextResponse.json({ ok: true });
  } catch (error) {
    sqlite.exec('ROLLBACK');
    console.error('Failed to persist heuristic evaluation', error);
    return NextResponse.json({ error: 'Could not save heuristic evaluation.' }, { status: 500 });
  }
}
