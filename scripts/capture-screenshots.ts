import AxeBuilder from '@axe-core/playwright';
import { chromium, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const baseUrl = process.env.BLM_BASE_URL ?? 'http://localhost:3000';
const outputDir = path.resolve('docs/screenshots');
const viewport = { width: 1920, height: 1080 };

const pages = [
  ['wireframes', '/wireframes'],
  ['design', '/design'],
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

async function screenshotElement(page: Page, selector: string, name: string) {
  const element = page.locator(selector);
  await element.scrollIntoViewIfNeeded();
  await element.screenshot({ path: path.join(outputDir, 'wireframes', `${name}.png`) });
}

async function captureTaskFrames(browser: Awaited<ReturnType<typeof chromium.launch>>) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const frames = path.join(outputDir, 'tasks');
  await mkdir(frames, { recursive: true });
  try {
    await page.goto(new URL('/console/users', baseUrl).toString(), { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(frames, 't1-step1.png'), fullPage: false });
    await page.getByPlaceholder('Search name, email, or role').fill('Malik Wassam');
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(frames, 't1-step2.png'), fullPage: false });
    await page.getByRole('button', { name: 'Change role' }).first().click();
    await page.screenshot({ path: path.join(frames, 't1-step3.png'), fullPage: false });
    await page.locator('#role-choice').selectOption('MENTOR');
    await page.getByRole('button', { name: 'Save role' }).click();
    await page.screenshot({ path: path.join(frames, 't1-step4.png'), fullPage: false });

    await page.goto(new URL('/console/dashboard', baseUrl).toString(), { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(frames, 't3-step1.png'), fullPage: false });
    await page.getByRole('link', { name: 'Analytics' }).first().click();
    await page.waitForURL('**/console/analytics');
    await page.screenshot({ path: path.join(frames, 't3-step2.png'), fullPage: false });
    await page.screenshot({ path: path.join(frames, 't3-step3.png'), fullPage: false });
  } finally {
    await context.close();
  }
}

async function main() {
  await mkdir(outputDir, { recursive: true });
  const browser = await chromium.launch({ headless: true, ...(process.env.BLM_CHROME_PATH ? { executablePath: process.env.BLM_CHROME_PATH } : {}) });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const violations: Array<{ route: string; violations: unknown[] }> = [];

  try {
    await mkdir(path.join(outputDir, 'wireframes'), { recursive: true });
    for (const [name, route] of pages) {
      await capture(page, name, route);
      const results = await new AxeBuilder({ page }).analyze();
      violations.push({ route, violations: results.violations });
      console.log(`Captured ${route} (${results.violations.length} axe violations)`);
      if (route === '/wireframes') {
        for (const [selector, screenshot] of [
          ['[data-wireframe="overview"]', 'overview'],
          ['[data-wireframe="users"]', 'users'],
          ['[data-wireframe="delete-dialog"]', 'delete-dialog'],
          ['[data-wireframe="more-menu"]', 'more-menu'],
          ['[data-wireframe="analytics"]', 'analytics'],
          ['[data-wireframe="palette-health"]', 'palette-health'],
        ]) await screenshotElement(page, selector, screenshot);
      }
    }
    await page.goto(new URL('/console/dashboard', baseUrl).toString(), { waitUntil: 'networkidle' });
    await page.keyboard.press('Control+k');
    await page.getByRole('dialog', { name: 'Global search and command palette' }).waitFor();
    await page.screenshot({ path: path.join(outputDir, 'console-command-palette.png'), fullPage: false });
    const paletteAxe = await new AxeBuilder({ page }).analyze();
    violations.push({ route: '/console/dashboard (command palette open)', violations: paletteAxe.violations });
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /All systems healthy/ }).click();
    await page.screenshot({ path: path.join(outputDir, 'console-health-popover.png'), fullPage: false });
    const healthAxe = await new AxeBuilder({ page }).analyze();
    violations.push({ route: '/console/dashboard (health popover open)', violations: healthAxe.violations });

    await page.goto(new URL('/console/users', baseUrl).toString(), { waitUntil: 'networkidle' });
    const duplicateRow = page.locator('[data-study-user-id="u8"]');
    await duplicateRow.getByRole('button', { name: /More actions/ }).click();
    await duplicateRow.getByRole('button', { name: 'Delete account' }).click();
    await page.locator('#delete-email').fill('demo.trader2@blm.trader');
    await page.screenshot({ path: path.join(outputDir, 'console-delete-dialog.png'), fullPage: false });
    const deleteAxe = await new AxeBuilder({ page }).analyze();
    violations.push({ route: '/console/users (delete dialog open)', violations: deleteAxe.violations });
    await page.getByRole('button', { name: 'Delete account' }).last().click();
    await page.getByRole('button', { name: 'Undo' }).waitFor();
    await page.screenshot({ path: path.join(outputDir, 'console-undo-toast.png'), fullPage: false });
    await captureTaskFrames(browser);

    await writeFile(
      path.resolve('docs/accessibility-report.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), viewport, violations }, null, 2),
    );
    const report = [
      '# Automated accessibility report', '',
      `Generated: ${new Date().toISOString()}`, '',
      `Automated axe-core/Playwright checks at ${viewport.width}×${viewport.height}. Routes and interactive states are listed below. This report covers automated rules only; manual keyboard, zoom, contrast and assistive technology checks remain in Phase 9.`, '',
      ...violations.map(({ route, violations: items }) => `## ${route}\n\n${Array.isArray(items) && items.length ? (items as Array<{ id: string; impact: string | null; help: string; nodes: unknown[] }>).map((item) => `- **${item.id}** (${item.impact ?? 'unknown'}): ${item.help}; ${item.nodes.length} affected node(s).`).join('\n') : 'No axe violations reported.'}`), '',
      '## Scope and limitations', '',
      'Axe results do not establish WCAG conformance. They do not replace keyboard-only walkthroughs, 200% zoom checks, or human review of focus order, wording, and chart alternatives. Re-run `npm run screenshots` after UI changes.', '',
    ].join('\n');
    await writeFile(path.resolve('docs/accessibility-report.md'), report);
  } finally {
    await browser.close();
  }
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
