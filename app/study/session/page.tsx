import { readFileSync } from 'node:fs';
import path from 'node:path';
import SessionRunner from '@/components/study/SessionRunner';

export default async function StudySessionPage({ searchParams }: { searchParams: Promise<{ preview?: string | string[] }> }) {
  const consentText = readFileSync(path.join(process.cwd(), 'docs', 'ethics-consent.md'), 'utf8');
  const preview = (await searchParams).preview;
  const previewStage = preview === 'sus' || preview === 'interview' ? preview : undefined;
  return <SessionRunner consentText={consentText} previewStage={previewStage}/>;
}
