import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const baseUrl = process.env.BLM_BASE_URL ?? 'http://localhost:3000';
const outputDir = path.resolve('screenshots', 'user-study');

type Participant = { code: string; completedAt: string | null };

async function main() {
  await mkdir(outputDir, { recursive: true });

  const participantsResponse = await fetch(new URL('/api/study-user/participants', baseUrl));
  if (!participantsResponse.ok) throw new Error(`Could not read participants: HTTP ${participantsResponse.status}`);
  const { participants } = (await participantsResponse.json()) as { participants: Participant[] };
  const completed = participants.filter((participant) => participant.completedAt);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();

  const go = async (route: string) => {
    const response = await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'networkidle' });
    if (!response?.ok()) throw new Error(`Could not open ${route}: HTTP ${response?.status() ?? 'no response'}`);
  };

  await go('/study-user');
  await page.screenshot({ path: path.join(outputDir, 'home-consent.png'), fullPage: true });
  console.log('Saved home-consent.png');

  await go('/study-user/results');
  await page.screenshot({ path: path.join(outputDir, 'results.png'), fullPage: true });
  console.log('Saved results.png');

  for (const participant of completed) {
    await go(`/study-user/results?participant=${encodeURIComponent(participant.code)}`);
    await page.screenshot({ path: path.join(outputDir, `${participant.code}-results.png`), fullPage: true });
    console.log(`Saved ${participant.code}-results.png`);
  }

  await browser.close();
  console.log(`Screenshots written to ${outputDir}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
