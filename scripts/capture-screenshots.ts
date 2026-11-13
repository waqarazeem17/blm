import AxeBuilder from '@axe-core/playwright';
import { chromium, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const baseUrl = process.env.BLM_BASE_URL ?? 'http://localhost:3000';
const outputDir = path.resolve('docs/screenshots');
const viewport = { width: 1920, height: 1080 };

const pages = [
  ['wireframes', '/wireframes'],
  ['baseline-dashboard', '/baseline/dashboard'],
  ['baseline-admin', '/baseline/admin'],
  ['baseline-analytics', '/baseline/analytics'],
  ['console-dashboard', '/console/dashboard'],
  ['console-users', '/console/users'],
  ['console-analytics', '/console/analytics'],
] as const;

async function capture(page: Page, name: string, route: string) {
  const response = await page.goto(new URL(route, baseUrl).toString(), {
    waitUntil: 'networkidle',
  });
  if (!response?.ok()) {
    throw new Error(`Could not capture ${route}: HTTP ${response?.status() ?? 'no response'}`);
  }
  await page.screenshot({ path: path.join(outputDir, `${name}.png`), fullPage: false });
}

async function main() {
  await mkdir(outputDir, { recursive: true });
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const violations: Array<{ route: string; violations: unknown[] }> = [];

  try {
    for (const [name, route] of pages) {
      await capture(page, name, route);
      const results = await new AxeBuilder({ page }).analyze();
      violations.push({ route, violations: results.violations });
      console.log(`Captured ${route} (${results.violations.length} axe violations)`);
    }
    await writeFile(
      path.resolve('docs/accessibility-report.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), viewport, violations }, null, 2),
    );
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
