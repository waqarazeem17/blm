# BlackLine Matrix continuation audit

Audit date: 2026-11-13 (Asia/Karachi)  
Scope: compare the repository as found with sections 2–9 and the section 11 acceptance checklist in the supplied Antigravity prompt. No feature code has been written during this audit.

## Repository and command audit

- Initial `git status`: branch `main...origin/main`, with substantial pre-existing modified and untracked work (see the initial user handoff). No files were staged by this audit. Git required the per-command `safe.directory` override because the checkout owner differs from the current Windows account.
- `git log --oneline -12`: `125e072 ai integration remaining and dashboards`, `1cc40eb first commit`, `86cd5b5 Initial commit from Create Next App`.
- `npm install`: completed; npm reported 20 vulnerabilities (8 moderate, 11 high, 1 critical) and install-script approval warnings for Prisma, sharp, and unrs-resolver.
- `npm run lint`: exit 0; two warnings for unused `_passwordHash` in `app/api/auth/me/route.ts` and `app/api/profile/route.ts`.
- `npm run build`: failed during TypeScript checking. `lib/study/tasks.ts:1` imports `AdminState`, which `lib/store/adminStore.tsx` declares locally but does not export. Next.js 16.2.10 also warns that root `middleware.ts` uses a deprecated convention; its warning recommends `proxy`.
- Next.js guidance checked before any edits: `node_modules/next/dist/docs/01-app/01-getting-started/02-project-structure.md`, `03-layouts-and-pages.md`, `15-route-handlers.md`, and `16-proxy.md`. Repo `AGENTS.md` says to consult the installed Next 16 docs before routing/data changes; `CLAUDE.md` includes `AGENTS.md`.

### Existing files in requested directories

`app/`: `page.tsx`, `layout.tsx`, `template.tsx`, `globals.css`; `login/page.tsx`, `register/page.tsx`; route group `(dashboard)` with `layout.tsx` and `dashboard`, `analytics`, `ai-analysis`, `trades`, `resources`, `forum`, `profile` pages; API route handlers under `api/auth`, `api/profile`, `api/trades`, `api/posts`, `api/mt5`, and `api/lessons`.

`components/`: public landing sections and layout; reusable UI; auth; current trading dashboard parts (`components/dashboard/*`); and `components/providers/LenisProvider.tsx`. No baseline, console, or study UI component trees are present.

`lib/`: existing auth/session/db/trading/forum/lesson/MT5 utilities; `lib/mock/{users,trades,health,metrics}.ts`; `lib/store/adminStore.tsx`; and `lib/study/{tasks,logger,stats}.ts`.

`docs/`: `01-existing-interface-analysis.md`, `02-data-collection-and-ethics.md`, `03-requirements-and-specifications.md`, `04-methodology.md`, `05-navigation-and-flows.md`, `ethics-consent.md`, and `evidence/README.md`.

`scripts/`: `verify-seed.ts`, `seed-lessons.mjs`, `mt5_bridge.py`, and `mt5_bridge_requirements.txt`.

## Section 10 phase status

| Phase | Status | Evidence and gap |
|---|---|---|
| 1. Setup | DONE | `AGENTS.md`, `CLAUDE.md`, `package.json`, `scripts/capture-screenshots.ts`; installed Next docs read; Playwright, axe-core, and tsx installed; `npm run screenshots` added. Route folders will be created with their ordered phases. Existing `middleware.ts` remains deprecated under installed Next 16. |
| 2. Data + store | PARTIAL | `lib/mock/{users,trades,health,metrics}.ts`, `lib/store/adminStore.tsx`, `lib/study/tasks.ts`, `scripts/verify-seed.ts`. Seed content and metric dictionary exist, but `AdminState` is not exported, build fails, and the required verification script was not run in this audit. Store is not wired into app routes and has no study-only reset UI. |
| 3. Baseline replica | NOT STARTED | No `app/baseline/*` or baseline components. Existing dashboard routes are a different product UI; they do not replicate the specified flawed admin screens. |
| 4. Console shell | NOT STARTED | No `app/console/*` or console shell. `components/dashboard/*` and `app/(dashboard)/*` implement the existing trading product, not the specified proposed admin console. |
| 5. Console pages | NOT STARTED | No Overview/Users/Analytics/Help pages at `/console/*`; existing `/analytics` is not the required admin analytics page. |
| 6. Study toolkit | PARTIAL | `lib/study/tasks.ts`, `logger.ts`, `stats.ts`, and `docs/ethics-consent.md` provide utilities/content. No `/study` routes or session runner, heuristic form, results dashboard, imports, or exports exist. The task module currently blocks build. |
| 7. Design artifacts | PARTIAL | `docs/05-navigation-and-flows.md` exists, but it describes unimplemented screens/flows. No `/wireframes`, `/design`, screenshot automation, generated screenshots, axe run, or accessibility report. |
| 8. Docs | PARTIAL | `docs/01`–`05`, `docs/ethics-consent.md`, and `docs/evidence/README.md` exist. Required `docs/06`–`10`, `docs/accessibility-report.md`, and README replacement are absent. Existing docs contain requirements and claims about planned/unbuilt study tooling; validate all claims against implementation before handoff. |
| 9. QA | NOT STARTED | No route implementation to walk through or viewport/accessibility verification. `npm run lint` passes with warnings; `npm run build` fails as noted. `npm run verify-seed` was not run. |

## Section 11 acceptance checklist

| # | Status | Reason |
|---|---|---|
| 1. P1–P15 fixed visibly in console and traceability matrix | FAIL | A traceability matrix exists in `docs/03-requirements-and-specifications.md`, but `/console` does not exist. The existing matrix/problem register does not match the supplied prompt's exact P1–P15 definitions. |
| 2. Consistent console KPI labels from `metrics.ts` | FAIL | `lib/mock/metrics.ts` exists, but no console screens consume it. |
| 3. Overview and Analytics fit viewport with KPIs/charts/health | FAIL | Required `/console` routes do not exist. |
| 4. Lock/Delete confirmations, Undo, separated actions, ≥44px targets | FAIL | No admin-user action UI exists. Existing trading UI actions are unrelated. |
| 5. Palette, filters, search, drill-downs, inline actions | FAIL | No specified console shell or admin screens. |
| 6. Faithful flawed baseline on same store | FAIL | No `/baseline` routes; shared store is not connected to any baseline/console pages. |
| 7. Real study runner and analysis/export; no fabricated results | FAIL | Only task/logger/stats utilities exist; no runner/results/export routes. No session result dataset was found. |
| 8. Heuristic form, change log, export | FAIL | No heuristic evaluation route or UI. |
| 9. Wireframes, nav/flows, screenshots, T1–T3 capture | FAIL | A documentation file `docs/05-navigation-and-flows.md` exists, but in-app artifacts and generated screenshot assets/scripts do not. |
| 10. AR1–AR10 verified, axe report, reduced motion | FAIL | `docs/03` lists AR requirements, but no generated `docs/accessibility-report.md`, axe tooling/run, or console implementation to verify. Existing `LenisProvider` has not been shown to honor reduced motion. |
| 11. All section 9 docs and README complete | FAIL | Only docs 01–05, consent, and evidence README exist; docs 06–10 and accessibility report are absent; root README remains the Create Next App template. |
| 12. Lint/build pass and existing landing/auth remain working | FAIL | Lint exits 0 with two warnings; build fails typecheck. Landing/login/register routes exist, but they were not browser-verified. |

## Bugs, deviations, and data integrity notes

- **Build blocker:** `lib/study/tasks.ts` imports a private `AdminState` type from `lib/store/adminStore.tsx`. It needs an intentional type export or a shared state type before build can pass.
- **Architecture conflict:** current app contains Prisma-backed auth, APIs, and trading dashboard (`prisma/`, `lib/db.ts`, `app/api/*`, `app/(dashboard)/*`), while the prompt requires a frontend-only mock/localStorage prototype and says the existing public/auth pages should remain. The intended coexistence strategy for the current dashboard/backend and new prototypes needs a decision before implementation.
- **Routes/labels:** current dashboard routes are `/dashboard`, `/analytics`, `/trades`, etc. Login and register currently redirect to `/dashboard` (`app/login/page.tsx`, `app/register/page.tsx`), not `/console/dashboard`. Neither the prompt's baseline labels/screens nor proposed console labels/screens are implemented.
- **Seed user drift:** `lib/mock/users.ts` seeds 53 accounts and includes some duplicates, but the fixed onboarding names do not match the required set: it has two `Usama Tariq` and two `Muhammad Sami ullah`, plus both Malik entries, while the prompt's five onboarding rows do not call for duplicate Usama. The prompt also specifically requires duplicate `Demo Trader` rows and names `Malik Wassam` for T1; these are seeded. Generated accounts are synthetic demo records, not study observations.
- **Aggregate claims:** `lib/mock/trades.ts` deterministically constructs demo trades to target supplied aggregate values and includes a `verifyAggregates()` check; `scripts/verify-seed.ts` wraps it. This is clearly mock/demo seed content, not real study data. The check was not run here, so exact reproduction is unverified. Comments say gross wins/losses are targeted, but rounding each trade may produce drift; verify before claiming exactness.
- **Task validity issues:** `lib/study/tasks.ts` T1/T2/T5 checks operate on hard-coded IDs/email and T5 only checks that one Demo Trader remains, not that the deleted user was the no-trade duplicate. T4 accepts any answer containing one generic healthy synonym and does not compare against current database/API states. Equivalent secondary task targets are recorded but unused by the success-check functions.
- **Metrics:** `lib/mock/metrics.ts` has a central dictionary, but its `totalTrades.legacy` string bundles inconsistent names (`Trade Volume / Network Activity`) and no console screen consumes the dictionary. Analytics definitions exist there; implementation is missing.
- **Study evidence:** no participant result records or generated study results were found. Several existing docs describe the study system and anticipated targets as if already established. Keep these clearly marked as requirements/plans or TODO(real data); do not present them as observed outcomes. `docs/01` and `docs/02` also need a source review to distinguish assignment evidence from assumptions.
- **Next.js migration:** installed Next.js is 16.2.10; `middleware.ts` triggers the documented deprecation warning. Consider the documented `proxy.ts` convention when this routing/auth layer is next changed, after deciding its relationship to the prototype routes.
- **Install warnings/security:** `npm install` reported 20 audit findings; inspect `npm audit` before dependency upgrades. npm also warned that five package lifecycle scripts are not approved in this environment.
- **Lint warnings:** unused destructured `_passwordHash` in `app/api/auth/me/route.ts` and `app/api/profile/route.ts`.

## Phase updates

- **Phase 1 complete:** installed the required browser automation/accessibility tooling and added the screenshot command/harness. Files touched in this phase: `package.json`, `package-lock.json`, `scripts/capture-screenshots.ts`. `npm run lint` passed with the two recorded warnings. `npm run build` was run before the setup commit and still fails on the pre-existing private `AdminState` type import in `lib/study/tasks.ts`.

## Next step

**Resume at section 10, Phase 2 (Data + store): export the store state type, validate the deterministic seed aggregates, and correct any mismatches before wiring the shared mock store into the new routes.**
