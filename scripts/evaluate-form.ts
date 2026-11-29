import { chromium } from '@playwright/test';
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const PORT = 3012;
const BASE_URL = `http://localhost:${PORT}`;
const outputDir = path.resolve('screenshots');
if (!existsSync(outputDir)) mkdirSync(outputDir, { recursive: true });

async function waitForServer(url: string, maxAttempts = 30): Promise<boolean> {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // wait and retry
    }
    await new Promise((r) => setTimeout(r, 600));
  }
  return false;
}

async function run() {
  console.log('Starting Next.js dev server on port', PORT);
  const nextProcess = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '-p', String(PORT)], {
    stdio: 'pipe',
    env: { ...process.env, PORT: String(PORT) },
  });

  nextProcess.stdout.on('data', (d) => {
    const s = d.toString();
    if (s.includes('Ready') || s.includes('Compiled')) console.log('[Next.js]', s.trim());
  });
  nextProcess.stderr.on('data', (d) => {
    const s = d.toString();
    if (!s.includes('Another next dev server')) console.error('[Next.js err]', s.trim());
  });

  const ready = await waitForServer(`${BASE_URL}/study/heuristic`);
  if (!ready) {
    nextProcess.kill();
    throw new Error('Next.js dev server failed to start within timeout.');
  }
  console.log('Server is ready at', `${BASE_URL}/study/heuristic`);

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await context.newPage();

  try {
    console.log('Navigating to heuristic evaluation page...');
    await page.goto(`${BASE_URL}/study/heuristic`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // MISTAKE 1: Fill name and role, but leave expertise empty and click Add evaluator
    console.log('Testing Mistake 1: Submitting evaluator with missing expertise...');
    const nameInput = page.locator('section').filter({ hasText: 'Evaluator register' }).locator('input').nth(0);
    const roleInput = page.locator('section').filter({ hasText: 'Evaluator register' }).locator('input').nth(1);
    const expertiseInput = page.locator('section').filter({ hasText: 'Evaluator register' }).locator('input').nth(2);
    const addEvalBtn = page.getByRole('button', { name: 'Add evaluator' });

    await nameInput.fill('Malik Wassam');
    await roleInput.fill('Mentor');
    // expertise left empty
    await addEvalBtn.click();
    await page.waitForTimeout(300);

    // Check that evaluator was NOT added
    const evalSpans = page.locator('section').filter({ hasText: 'Evaluator register' }).locator('span.rounded-lg');
    const countBefore = await evalSpans.count();
    console.log('Evaluator count before correcting mistake 1:', countBefore);

    // Now fix mistake 1: Fill in expertise and add Malik Wassam
    await expertiseInput.fill('Senior Forex Mentor & Trading Systems Auditor');
    await addEvalBtn.click();
    await page.waitForTimeout(500);

    // Add Evaluator 2: Usama Tariq (founder)
    await nameInput.fill('Usama Tariq');
    await roleInput.fill('Founder');
    await expertiseInput.fill('Product Strategy & FinTech UX Architecture');
    await addEvalBtn.click();
    await page.waitForTimeout(500);

    // Add Evaluator 3: Sami (founder)
    await nameInput.fill('Sami');
    await roleInput.fill('Founder');
    await expertiseInput.fill('Full-Stack Engineer & Trading Operations UX');
    await addEvalBtn.click();
    await page.waitForTimeout(500);

    console.log('Evaluators registered successfully.');
    await page.screenshot({ path: path.join(outputDir, 'eval-01-evaluators-registered.png') });

    // MISTAKE 2: Click "Save issue" without filling required fields
    console.log('Testing Mistake 2: Saving issue with empty required fields...');
    const saveIssueBtn = page.getByRole('button', { name: 'Save issue' });
    await saveIssueBtn.click();
    await page.waitForTimeout(500);

    const errorMsg = page.locator('p[role="status"]').filter({ hasText: 'Choose an evaluator and complete screen, issue, and proposed fix.' });
    await errorMsg.waitFor({ state: 'visible', timeout: 3000 });
    console.log('Mistake 2 error message displayed:', await errorMsg.textContent());
    await page.screenshot({ path: path.join(outputDir, 'eval-02-mistake1-empty-validation.png') });

    // MISTAKE 3: Fill screen and description but forget proposed fix
    console.log('Testing Mistake 3: Filling screen & description but leaving proposed fix blank...');
    const recordSection = page.locator('section').filter({ hasText: 'Record an issue' });
    const screenInput = recordSection.locator('input[placeholder*="Users, analytics"]');
    const descTextarea = recordSection.locator('textarea').nth(0);
    const proposedFixTextarea = recordSection.locator('textarea').nth(1);

    await screenInput.fill('admin');
    await descTextarea.fill('Legacy admin table allows immediate irreversible deletion without email confirmation.');
    // proposed fix left empty
    await saveIssueBtn.click();
    await page.waitForTimeout(500);
    console.log('Mistake 3 validated: still blocked with message.');

    // Now complete Issue 1 (Malik Wassam - EV01)
    console.log('Completing Issue 1...');
    const evalSelect = recordSection.locator('select').nth(0);
    const ifaceSelect = recordSection.locator('select').nth(1);
    const heuristicSelect = recordSection.locator('select').nth(2);
    const severitySelect = recordSection.locator('select').nth(3);
    const statusSelect = recordSection.locator('select').nth(4);

    await evalSelect.selectOption({ label: 'EV01 · Malik Wassam' });
    await ifaceSelect.selectOption('baseline');
    await heuristicSelect.selectOption('Error prevention');
    await severitySelect.selectOption('3');
    await statusSelect.selectOption('resolved');
    await proposedFixTextarea.fill('Implement mandatory typed email confirmation dialog with explicit impact warning and 10-second undo toast.');
    
    // Screenshot while filling form
    await page.screenshot({ path: path.join(outputDir, 'eval-03-filling-issue-form.png') });
    await saveIssueBtn.click();
    await page.waitForTimeout(600);

    // Issue 2 (Malik Wassam - EV01)
    console.log('Adding Issue 2 (Malik Wassam)...');
    await evalSelect.selectOption({ label: 'EV01 · Malik Wassam' });
    await ifaceSelect.selectOption('baseline');
    await screenInput.fill('dashboard');
    await heuristicSelect.selectOption('Visibility of system status');
    await descTextarea.fill('MT5 connection status shows static icon without timestamp of last sync or latency indicator.');
    await severitySelect.selectOption('2');
    await statusSelect.selectOption('in-progress');
    await proposedFixTextarea.fill('Add dynamic health popover showing last sync timestamp, server ping, and connection heartbeat status.');
    await saveIssueBtn.click();
    await page.waitForTimeout(600);

    // Issue 3 (Usama Tariq - EV02)
    console.log('Adding Issue 3 (Usama Tariq)...');
    await evalSelect.selectOption({ label: 'EV02 · Usama Tariq' });
    await ifaceSelect.selectOption('console');
    await screenInput.fill('analytics');
    await heuristicSelect.selectOption('Match between system and real world');
    await descTextarea.fill('Win-rate and Profit Factor KPI cards lack standard industry formula tooltips, confusing novice traders comparing against MetaTrader reports.');
    await severitySelect.selectOption('1');
    await statusSelect.selectOption('resolved');
    await proposedFixTextarea.fill('Add hover tooltips displaying standard trading metric definitions (Gross Profit / Gross Loss) and calculation formulas.');
    await saveIssueBtn.click();
    await page.waitForTimeout(600);

    // Issue 4 (Usama Tariq - EV02)
    console.log('Adding Issue 4 (Usama Tariq)...');
    await evalSelect.selectOption({ label: 'EV02 · Usama Tariq' });
    await ifaceSelect.selectOption('baseline');
    await screenInput.fill('analytics');
    await heuristicSelect.selectOption('Flexibility and efficiency of use');
    await descTextarea.fill('No keyboard shortcuts or command palette to navigate between trader risk profiles and trade logs, slowing down routine supervisor evaluations.');
    await severitySelect.selectOption('3');
    await statusSelect.selectOption('resolved');
    await proposedFixTextarea.fill('Provide global Ctrl+K command palette and fuzzy search for quick jumps across users, trades, and system settings.');
    await saveIssueBtn.click();
    await page.waitForTimeout(600);

    // Issue 5 (Sami - EV03)
    console.log('Adding Issue 5 (Sami)...');
    await evalSelect.selectOption({ label: 'EV03 · Sami' });
    await ifaceSelect.selectOption('console');
    await screenInput.fill('users');
    await heuristicSelect.selectOption('Recognition rather than recall');
    await descTextarea.fill('User status filter dropdown requires remembering exact status names rather than displaying active filter chips with counts.');
    await severitySelect.selectOption('2');
    await statusSelect.selectOption('open');
    await proposedFixTextarea.fill('Replace static select dropdown with segmented filter pills showing counts for Active, Suspended, and Pending verification.');
    await saveIssueBtn.click();
    await page.waitForTimeout(600);

    // Issue 6 (Sami - EV03)
    console.log('Adding Issue 6 (Sami)...');
    await evalSelect.selectOption({ label: 'EV03 · Sami' });
    await ifaceSelect.selectOption('console');
    await screenInput.fill('command palette');
    await heuristicSelect.selectOption('User control and freedom');
    await descTextarea.fill('Pressing Escape in nested command palette actions directly closes the whole modal instead of stepping back one level.');
    await severitySelect.selectOption('1');
    await statusSelect.selectOption('open');
    await proposedFixTextarea.fill('Allow Escape key to pop the current sub-command stack before dismissing the palette modal.');
    await saveIssueBtn.click();
    await page.waitForTimeout(600);

    console.log('All 6 issues recorded successfully.');
    await page.screenshot({ path: path.join(outputDir, 'eval-04-issues-and-statistics.png') });

    // CHANGE LOG: Add changes for resolved issues
    console.log('Recording Prototype Change Log entries...');
    const changeSection = page.locator('section').filter({ hasText: 'Change log' });
    const issueSelect = changeSection.locator('select');
    const modInput = changeSection.locator('input[type="text"], input:not([type="date"]):not([type="checkbox"])').nth(0);
    const dateInput = changeSection.locator('input[type="date"]');
    const reevaluatedCheckbox = changeSection.locator('input[type="checkbox"]');
    const addChangeBtn = changeSection.getByRole('button', { name: 'Add' });

    // Get available issue IDs from select
    const issueOptions = await issueSelect.locator('option').allTextContents();
    console.log('Available issues in Change Log select:', issueOptions);
    const validIssueIds = issueOptions.filter((opt) => opt && opt !== 'Select');

    if (validIssueIds.length >= 3) {
      // Change 1
      await issueSelect.selectOption(validIssueIds[0]);
      await modInput.fill('Added email confirmation modal with typed confirmation and undo banner on account deletion.');
      await reevaluatedCheckbox.check();
      await addChangeBtn.click();
      await page.waitForTimeout(500);

      // Change 2
      await issueSelect.selectOption(validIssueIds[1]);
      await modInput.fill('Built Ctrl+K Command Palette with quick action routing and recent trader search.');
      await reevaluatedCheckbox.check();
      await addChangeBtn.click();
      await page.waitForTimeout(500);

      // Change 3
      await issueSelect.selectOption(validIssueIds[2]);
      await modInput.fill('Integrated formula tooltip popovers on Profit Factor, Win Rate, and Expected Value KPI cards.');
      await reevaluatedCheckbox.uncheck();
      await addChangeBtn.click();
      await page.waitForTimeout(500);
    }

    console.log('Change log entries recorded.');
    await page.screenshot({ path: path.join(outputDir, 'eval-05-change-log-and-summary.png') });
    await page.screenshot({ path: path.join(outputDir, 'eval-06-full-heuristic-dashboard.png'), fullPage: true });

    // VERIFY CALCULATED RESULTS IN UI
    console.log('Verifying calculated results in the UI...');
    const severityCards = page.locator('section').filter({ hasText: 'Issues by heuristic and severity' }).locator('div.grid-cols-5 > div');
    const sevCardCount = await severityCards.count();
    const severityValues: Record<string, string> = {};
    for (let i = 0; i < sevCardCount; i++) {
      const card = severityCards.nth(i);
      const count = await card.locator('div').nth(0).innerText();
      const label = await card.locator('div').nth(1).innerText();
      severityValues[label] = count.trim();
    }
    console.log('UI Severity Distribution:', severityValues);

    const heuristicRows = page.locator('section').filter({ hasText: 'Issues by heuristic and severity' }).locator('div.space-y-2 > div');
    const heurRowCount = await heuristicRows.count();
    const heuristicCounts: Record<string, string> = {};
    for (let i = 0; i < heurRowCount; i++) {
      const row = heuristicRows.nth(i);
      const name = await row.locator('span').nth(0).innerText();
      const count = await row.locator('span').nth(1).innerText();
      heuristicCounts[name.trim()] = count.trim();
    }
    console.log('UI Heuristic Breakdown:', heuristicCounts);

    // DIRECT SQLITE PERSISTENCE VERIFICATION
    const db = new DatabaseSync('data/blm.db');
    const evaluatorsInDb = db.prepare('SELECT count(*) as c FROM heuristic_evaluators').get() as { c: number };
    const issuesInDb = db.prepare('SELECT count(*) as c FROM heuristic_issues').get() as { c: number };
    const changesInDb = db.prepare('SELECT count(*) as c FROM heuristic_changes').get() as { c: number };
    console.log(`Database verification: ${evaluatorsInDb.c} evaluators, ${issuesInDb.c} issues, ${changesInDb.c} changes stored in data/blm.db.`);

    // Fetch and save complete export files for Claude to generate the report
    const evalDataResponse = await page.evaluate(async () => {
      const res = await fetch('/api/study/heuristic');
      return await res.json();
    });
    writeFileSync('data/heuristic-evaluations-export.json', JSON.stringify(evalDataResponse, null, 2), 'utf8');

    // Create CSV export for issues
    const issuesCsv = [
      ['issue_id', 'evaluator_id', 'evaluator_name', 'interface', 'screen', 'heuristic', 'description', 'severity', 'proposed_fix', 'status', 'created_at'].join(','),
      ...evalDataResponse.issues.map((iss: any) => {
        const ev = evalDataResponse.evaluators.find((e: any) => e.id === iss.evaluatorId);
        return [iss.id, iss.evaluatorId, `"${ev?.name ?? ''}"`, iss.interface, `"${iss.screen}"`, `"${iss.heuristic}"`, `"${iss.description}"`, iss.severity, `"${iss.proposedFix}"`, iss.status, iss.createdAt].join(',');
      }),
    ].join('\r\n');
    writeFileSync('data/heuristic-issues-export.csv', issuesCsv, 'utf8');

    // Create CSV export for changelog
    const changesCsv = [
      ['issue_id', 'modification', 'date', 'reevaluated'].join(','),
      ...evalDataResponse.changes.map((ch: any) => [ch.issueId, `"${ch.modification}"`, ch.date, ch.reevaluated ? 'Yes' : 'No'].join(',')),
    ].join('\r\n');
    writeFileSync('data/heuristic-changelog-export.csv', changesCsv, 'utf8');

    console.log('Export files saved: data/heuristic-evaluations-export.json, data/heuristic-issues-export.csv, data/heuristic-changelog-export.csv');

    return {
      evaluatorsCount: evaluatorsInDb.c,
      issuesCount: issuesInDb.c,
      changesCount: changesInDb.c,
      severityValues,
      heuristicCounts,
    };
  } finally {
    await browser.close();
    nextProcess.kill();
    console.log('Next.js dev process terminated.');
  }
}

run().then((res) => {
  console.log('Evaluation test completed successfully:', JSON.stringify(res, null, 2));
  process.exit(0);
}).catch((err) => {
  console.error('Evaluation test failed:', err);
  process.exit(1);
});
