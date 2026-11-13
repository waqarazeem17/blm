import { readFileSync } from 'node:fs';
import path from 'node:path';
import SessionRunner from '@/components/study/SessionRunner';

export default function StudySessionPage() {
  const consentText = readFileSync(path.join(process.cwd(), 'docs', 'ethics-consent.md'), 'utf8');
  return <SessionRunner consentText={consentText}/>;
}
