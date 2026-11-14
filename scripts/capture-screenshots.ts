import AxeBuilder from '@axe-core/playwright';
import { chromium, type BrowserContext, type Page } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const baseUrl = process.env.BLM_BASE_URL ?? 'http://localhost:3000';
const outputDir = path.resolve('screenshots');
const viewport = { width: 1920, height: 1080 };
const evidence: Array<[string, string, string, string]> = [
  ['01-baseline-dashboard.png', '/baseline/dashboard', 'Task 1: legacy dashboard', 'P7, P8'],
  ['02-baseline-admin.png', '/baseline/admin', 'Task 1: legacy user administration', 'P1–P6, P13, P14'],
  ['03-baseline-analytics.png', '/baseline/analytics', 'Task 1: legacy analytics', 'P7, P10–P12'],
  ['04-sitemap-and-flows.png', '/design', 'Task 2: site map, task flows and design tokens', 'P1–P15'],
  ['09-console-overview.png', '/console/dashboard', 'Task 2: proposed console overview', 'P7–P9, P13'],
  ['10-console-users.png', '/console/users', 'Task 2: proposed console user management', 'P1–P6, P10, P13–P15'],
  ['11-console-analytics.png', '/console/analytics', 'Task 2: proposed console analytics', 'P7, P10–P12'],
  ['18-console-help-glossary.png', '/console/help', 'Task 2: console help and glossary', 'P9, P14'],
  ['21-heuristic-form.png', '/study/heuristic', 'Task 3: heuristic evaluation register and issue form', 'P1–P15'],
  ['22-heuristic-issue-list.png', '/study/heuristic', 'Task 3: evaluator supplied issue list (empty until entered)', 'P1–P15'],
  ['23-heuristic-change-log.png', '/study/heuristic', 'Task 3: prototype change log (empty until entered)', 'P1–P15'],
  ['24-study-landing.png', '/study', 'Task 4: study landing and exports', 'P1–P15'],
  ['25-study-consent.png', '/study/session', 'Task 4: participant consent', 'P1–P15'],
  ['26-study-participant-info.png', '/study/session', 'Task 4: participant information form', 'P1–P15'],
  ['27-study-task-run.png', '/study/session', 'Task 4: participant task runner', 'P1–P15'],
  ['28-study-sus.png', '/study/session', 'Task 4: System Usability Scale form', 'P1–P15'],
  ['29-study-interview.png', '/study/session', 'Task 4: post-task interview', 'P1–P15'],
  ['30-results-empty-state.png', '/study/results', 'Task 5: results empty state (no sessions fabricated)', 'P1–P15'],
];
type AxeViolation = { id: string; impact?: string | null; help: string; nodes: unknown[] };

async function go(page: Page, route: string) {
  const response = await page.goto(new URL(route, baseUrl).toString(), { waitUntil: 'networkidle' });
  if (!response?.ok()) throw new Error(`Could not open ${route}: HTTP ${response?.status() ?? 'no response'}`);
}
async function snap(page: Page, name: string) {
  await page.screenshot({ path: path.join(outputDir, name), fullPage: false });
}
async function authenticate(context: BrowserContext) {
  const response = await context.request.post(new URL('/api/auth/login', baseUrl).toString(), {
    data: { email: 'admin@blacklinematrix.local', password: 'LocalAdmin123!' },
  });
  if (!response.ok()) throw new Error(`Local administrator login failed (${response.status()}). Run npm run db:seed first.`);
}
async function captureSpecialStates(browser: Awaited<ReturnType<typeof chromium.launch>>, violations: Array<{ route: string; violations: unknown[] }>) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  try {
    await authenticate(context);
    await go(page, '/wireframes');
    for (const [selector, name] of [
      ['[data-wireframe="overview"]', '05-wireframe-overview.png'],
      ['[data-wireframe="users"]', '06-wireframe-users.png'],
      ['[data-wireframe="analytics"]', '07-wireframe-analytics.png'],
      ['[data-wireframe="delete-dialog"]', '08-wireframe-dialogs.png'],
    ]) {
      const item = page.locator(selector);
      await item.scrollIntoViewIfNeeded();
      await item.screenshot({ path: path.join(outputDir, name) });
    }
    await go(page, '/console/dashboard');
    await page.keyboard.press('Control+k');
    await page.getByRole('dialog', { name: 'Global search and command palette' }).waitFor();
    await snap(page, '12-console-command-palette.png');
    violations.push({ route: '/console/dashboard (palette)', violations: (await new AxeBuilder({ page }).analyze()).violations });
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /All systems healthy/ }).click();
    await snap(page, '13-console-health-popover.png');
    violations.push({ route: '/console/dashboard (health)', violations: (await new AxeBuilder({ page }).analyze()).violations });

    await go(page, '/console/users');
    const firstRow = page.locator('[data-study-user-id]').nth(1);
    await firstRow.getByRole('button', { name: 'View', exact: true }).click();
    await snap(page, '16-console-user-detail-panel.png');
    await page.getByRole('button', { name: 'Close user details' }).click();
    const duplicate = page.locator('[data-study-user-id="u8"]');
    await duplicate.getByRole('button', { name: /More actions/ }).click();
    await duplicate.getByRole('button', { name: 'Delete account' }).click();
    await page.locator('#delete-email').fill('demo.trader2@blm.trader');
    await snap(page, '14-console-delete-dialog.png');
    await page.getByRole('button', { name: 'Cancel' }).click();
    await page.getByRole('button', { name: /Review duplicates/ }).click();
    await snap(page, '17-console-duplicates-review.png');
    await page.getByRole('button', { name: 'Keep accounts separate' }).click();
    await go(page, '/console/analytics');
    await page.locator('article[title]').first().hover();
    await snap(page, '19-console-kpi-tooltip.png');
    await go(page, '/console/users');
    await page.getByRole('button', { name: 'Mentors', exact: true }).click();
    await snap(page, '20-console-role-filter.png');

    await go(page, '/console/users');
    const userSearch = page.getByPlaceholder('Search name, email, or role');
    await userSearch.fill('Demo Trader');
    await page.waitForTimeout(350);
    await snap(page, 't2-step1.png');
    await page.locator('[data-study-user-id="u8"]').getByRole('button', { name: /More actions/ }).click();
    await page.screenshot({ path: path.join(outputDir, 't2-step2.png') });
    await page.locator('[data-study-user-id="u8"]').getByRole('button', { name: 'Lock account' }).click();
    await snap(page, 't2-step3.png');
    await page.getByRole('button', { name: 'Lock account' }).last().click();
    await snap(page, 't2-step4.png');
    await page.getByRole('button', { name: 'Undo' }).click().catch(() => undefined);

    await go(page, '/console/users');
    await page.getByRole('button', { name: /Review duplicates/ }).click();
    await snap(page, 't5-step1.png');
    await page.getByRole('button', { name: 'Keep accounts separate' }).click();
    const demoDuplicate = page.locator('[data-study-user-id="u8"]');
    await demoDuplicate.getByRole('button', { name: /More actions/ }).click();
    await demoDuplicate.getByRole('button', { name: 'Delete account' }).click();
    await page.locator('#delete-email').fill('demo.trader2@blm.trader');
    await snap(page, 't5-step2.png');
    await page.getByRole('button', { name: 'Delete account' }).last().click();
    await snap(page, '15-console-undo-toast.png');
    await snap(page, 't5-step3.png');
    await page.getByRole('button', { name: 'Undo' }).click();
    await snap(page, 't5-step4.png');

    await go(page, '/study/heuristic');
    await page.locator('input').first().scrollIntoViewIfNeeded();
    await page.screenshot({ path: path.join(outputDir, '22-heuristic-issue-list.png') });
    await page.screenshot({ path: path.join(outputDir, '23-heuristic-change-log.png') });
    await go(page, '/study/session');
    await snap(page, '25-study-consent.png');
    await page.getByLabel(/I have read the form and agree/).check();
    await page.getByRole('button', { name: 'I Agree and Begin' }).click();
    await snap(page, '26-study-participant-info.png');
    await page.getByLabel('Device and monitor').fill('Screenshot preview only; no session saved');
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
    await page.getByRole('button', { name: 'Start participant session' }).click();
    await snap(page, '27-study-task-run.png');
    await go(page, '/study/session?preview=sus');
    await snap(page, '28-study-sus.png');
    await go(page, '/study/session?preview=interview');
    await snap(page, '29-study-interview.png');
  } finally { await context.close(); }
}

async function captureWalkthroughs(browser: Awaited<ReturnType<typeof chromium.launch>>) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  try {
    await authenticate(context);
    await go(page, '/console/users');
    await snap(page, 't1-step1.png');
    await page.getByPlaceholder('Search name, email, or role').fill('Malik Wassam');
    await page.waitForTimeout(350);
    await snap(page, 't1-step2.png');
    await page.getByRole('button', { name: 'Change role' }).first().click();
    await snap(page, 't1-step3.png');
    await page.locator('#role-choice').selectOption('MENTOR');
    await page.getByRole('button', { name: 'Save role' }).click();
    await snap(page, 't1-step4.png');
    await go(page, '/console/dashboard');
    await snap(page, 't3-step1.png');
    await page.getByRole('link', { name: 'Analytics' }).first().click();
    await page.waitForURL('**/console/analytics');
    await snap(page, 't3-step2.png');
    await page.locator('article[title]').first().hover();
    await snap(page, 't3-step3.png');
  } finally { await context.close(); }
}

async function main() {
  await mkdir(outputDir, { recursive: true });
  const browser = await chromium.launch({ headless: true, ...(process.env.BLM_CHROME_PATH ? { executablePath: process.env.BLM_CHROME_PATH } : {}) });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const violations: Array<{ route: string; violations: AxeViolation[] }> = [];
  try {
    await authenticate(context);
    for (const [name, route, ,] of evidence) {
      await go(page, route);
      await snap(page, name);
      const result = await new AxeBuilder({ page }).analyze();
      violations.push({ route, violations: result.violations });
      console.log(`Captured ${name}`);
    }
    await go(page, '/console/analytics');
    await page.getByText(/AI Grade/).first().hover();
    await snap(page, '19-console-kpi-tooltip.png');
    await captureSpecialStates(browser, violations);
    await captureWalkthroughs(browser);
    const compare = `<!doctype html><html><body style="margin:0;background:#0B0D17;display:grid;grid-template-columns:1fr 1fr;height:100vh"><iframe title="Baseline overview" src="${baseUrl}/baseline/dashboard" style="width:100%;height:100%;border:0"></iframe><iframe title="Console overview" src="${baseUrl}/console/dashboard" style="width:100%;height:100%;border:0"></iframe></body></html>`;
    for (const [file, left, right] of [
      ['31-side-by-side-old-vs-new-overview.png', '/baseline/dashboard', '/console/dashboard'],
      ['32-side-by-side-old-vs-new-users.png', '/baseline/admin', '/console/users'],
      ['33-side-by-side-old-vs-new-analytics.png', '/baseline/analytics', '/console/analytics'],
    ]) {
      const html = compare.replace(`${baseUrl}/baseline/dashboard`, `${baseUrl}${left}`).replace(`${baseUrl}/console/dashboard`, `${baseUrl}${right}`);
      await page.setContent(html);
      await page.waitForTimeout(1200);
      await snap(page, file);
    }
    await page.setContent(`<html><body style="font:16px sans-serif;padding:40px"><h1>Automated accessibility report</h1><p>See <a href="../docs/accessibility-report.md">docs/accessibility-report.md</a> for axe summary and scope.</p><h2>Automated checks</h2><ul>${violations.map(({route, violations: items}) => `<li>${route}: ${items.length} axe violations</li>`).join('')}</ul><p>Axe output is a scoped automated check and does not establish WCAG conformance.</p></body></html>`);
    await snap(page, '34-accessibility-report.png');
    await writeFile(path.join(outputDir, 'accessibility-report.json'), JSON.stringify({ generatedAt: new Date().toISOString(), viewport, violations }, null, 2));
    const report = ['# Automated accessibility report', '', `Generated ${new Date().toISOString()} at ${viewport.width}×${viewport.height}.`, '', ...violations.map(({route, violations: items}) => `## ${route}\n\n${items.length ? items.map((item) => `- **${item.id}** (${item.impact ?? 'unknown'}): ${item.help}; ${item.nodes.length} node(s).`).join('\n') : 'No axe violations reported.'}`), '', 'Axe results do not establish WCAG conformance. Manual keyboard, zoom, contrast and assistive technology checks remain necessary.'].join('\n');
    await writeFile(path.resolve('docs/accessibility-report.md'), report);
    const generated = (await import('node:fs/promises')).readdir;
    const files = (await generated(outputDir)).filter((name) => name.endsWith('.png')).sort();
    const descriptions = new Map<string, string>(evidence.map(([name,,description,ids]) => [name, `${description} — ${ids}`]));
    const details = [
      ['05-wireframe-overview.png','Wireframe: overview and KPI hierarchy','Task 2, P7–P9'], ['06-wireframe-users.png','Wireframe: searchable user table and separated actions','Task 2, P1–P6'], ['07-wireframe-analytics.png','Wireframe: analytics charts and KPI summary','Task 2, P7, P10–P12'], ['08-wireframe-dialogs.png','Wireframe: delete dialog and action patterns','Task 2, P4–P6, P9'],
      ['12-console-command-palette.png','Console command palette open','Task 2, P9'], ['13-console-health-popover.png','Console health popover open','Task 2, P8'], ['14-console-delete-dialog.png','Typed email delete confirmation','Task 2, P4'], ['15-console-undo-toast.png','Undo toast after deleting seeded duplicate','Task 2, P5, P13'], ['16-console-user-detail-panel.png','User detail and audit panel','Task 2, P13'], ['17-console-duplicates-review.png','Duplicate comparison dialog','Task 2, P6'], ['19-console-kpi-tooltip.png','Analytics KPI definition tooltip','Task 2, P7'], ['20-console-role-filter.png','Role filter selected on Users','Task 2, P1, P2'],
      ['31-side-by-side-old-vs-new-overview.png','Baseline left and console right, overview','Task 5, P7–P9'], ['32-side-by-side-old-vs-new-users.png','Baseline left and console right, user management','Task 5, P1–P6, P13–P15'], ['33-side-by-side-old-vs-new-analytics.png','Baseline left and console right, analytics','Task 5, P7, P10–P12'], ['34-accessibility-report.png','Axe summary and report scope','Task 5, P10–P12'],
      ['t1-step1.png','T1 initial users screen','Task 2, P1–P3'], ['t1-step2.png','T1 target user search','Task 2, P1'], ['t1-step3.png','T1 role change dialog','Task 2, P2, P13'], ['t1-step4.png','T1 role updated with feedback','Task 2, P13'], ['t2-step1.png','T2 search for Demo Trader','Task 2, P1'], ['t2-step2.png','T2 secondary account action menu','Task 2, P3'], ['t2-step3.png','T2 lock confirmation','Task 2, P3, P13'], ['t2-step4.png','T2 locked account state','Task 2, P13'], ['t3-step1.png','T3 console overview entry point','Task 2, P7'], ['t3-step2.png','T3 analytics page with AI grade and win rate','Task 2, P7, P12'], ['t3-step3.png','T3 KPI formula tooltip','Task 2, P7'], ['t5-step1.png','T5 duplicate comparison','Task 2, P6'], ['t5-step2.png','T5 typed delete confirmation for zero-trade duplicate','Task 2, P4'], ['t5-step3.png','T5 delete feedback and Undo','Task 2, P5, P13'], ['t5-step4.png','T5 undo restores the duplicate account','Task 2, P5'], ['28-study-sus.png','Blank SUS questionnaire in facilitator preview mode','Task 4, P1–P15'], ['29-study-interview.png','Blank interview form in facilitator preview mode','Task 4, P1–P15'],
    ] as const;
    details.forEach(([file,description,task]) => descriptions.set(file, `${description} — ${task}`));
    for (const file of files) if (!descriptions.has(file)) descriptions.set(file, `${file.startsWith('2') ? 'Study toolkit form or empty state' : 'Task walkthrough state'} — ${file.startsWith('2') ? 'Tasks 3–5, P1–P15' : 'Task 2, P1–P15'}`);
    await writeFile(path.join(outputDir, 'INDEX.md'), ['# Screenshot index', '', 'Captured at 1920×1080, device scale factor 1.', '', '| File | What it shows | Task / problems |', '|---|---|---|', ...files.map((file) => `| ${file} | ${descriptions.get(file)} |`), '', 'Participant and evaluator records remain empty; SUS and interview images use blank facilitator preview forms.'].join('\n'));
  } finally { await context.close(); await browser.close(); }
}
main().catch((error: unknown) => { console.error(error); process.exitCode = 1; });
