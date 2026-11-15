# BlackLine Matrix

BlackLine Matrix is a local-first trading education platform and a usability research prototype. It ships two administrator experiences over the same data:

- **Baseline** — a faithful replica of a legacy admin interface, including the interaction problems recorded in the problem register.
- **Console** — the proposed redesign with a command palette, health popover, inline validation, undo, and accessible feedback.

Both interfaces read and write the same SQLite database, so task timings and error counts can be compared under identical seed data. A built-in study toolkit collects consent, task runs, SEQ, SUS, interview answers, heuristic findings, and prototype changes, then derives results only from saved records.

> The repository contains **no real participant or evaluator data**. Study tables start empty, and all collected data stays in the local, git-ignored `data/` directory.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19) |
| Styling | Tailwind CSS v4, lucide-react icons, Framer Motion |
| Database | SQLite — Prisma for product models, Node `node:sqlite` for prototype and study records |
| Auth | JWT session cookies (`jose`) with bcrypt password hashing |
| Tooling | TypeScript, ESLint, Playwright + axe-core |

The console routes are protected by an `ADMIN` session; the baseline and product routes are open for comparison tasks.

---

## Getting started

Requirements: Node.js 20+ (Node 24 recommended, `node:sqlite` is used), npm.

```bash
npm install
npm run db:seed     # create data/blm.db and load synthetic demo data
npm run dev         # http://localhost:3000
```

Useful commands:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm run db:seed` | Seed 53 users, trades, lessons and the local admin |
| `npm run db:reset` | Drop and reseed local data |
| `npm run verify-seed` | Check seeded aggregates |
| `npm run screenshots` | Capture numbered 1920×1080 report images with Playwright (dev server must be running) |

### Local admin account

The seed creates a local-only administrator:

```
admin@blacklinematrix.local
LocalAdmin123!
```

Override before seeding with `BLM_LOCAL_ADMIN_EMAIL` and `BLM_LOCAL_ADMIN_PASSWORD`. These credentials are for local demonstration only; never reuse them in a deployed environment.

---

## Routes

**Product**

- `/` landing page
- `/login`, `/register`
- `/dashboard`, `/analytics`, `/trades`, `/ai-analysis`, `/resources`, `/forum`, `/profile`

**Research interfaces**

- Baseline: `/baseline/dashboard`, `/baseline/admin`, `/baseline/analytics`, `/baseline/content`, `/baseline/forum`
- Console: `/console/dashboard`, `/console/users`, `/console/analytics`, `/console/content`, `/console/forum`, `/console/help`

**Study toolkit**

- `/study` — hub, session import/export, demo data reset
- `/study/session` — consent, counterbalanced tasks, timing, SEQ, SUS, interview
- `/study/heuristic` — evaluator register, Nielsen findings, severity, screenshots, change log
- `/study/results` — derived measures, statistics, CSV/Markdown export

**Design artifacts**

- `/design` — sitemap, task flows, tokens
- `/wireframes` — low-fidelity structural sketches

---

## Repository layout

```
app/                 Next.js routes, API handlers and route groups
components/          UI primitives, console views, study runner
lib/                 Data access, auth, study storage, statistics, seed
prisma/              Prisma schema and migrations for product models
scripts/             Seeding, reset, verification, screenshot capture
data/                Local SQLite database and exports (git-ignored)
docs/                Study methodology, requirements, ethics, analysis
screenshots/         Generated report images and their index
```

---

## Data and privacy

- `data/blm.db` (plus `-wal` and `-shm`) holds product data, accounts, and study records. It never leaves the machine and is excluded from version control.
- Exported study files (`.json`, `.csv`, `.md`) are written locally under `data/` and are also ignored.
- Study tables are empty after seeding; results render an explicit empty state until records exist.
- Consent text states that no personal data is required, participant codes are non-identifying, and screenshots must not contain personal information.
- Evaluation screenshots of real named evaluators are stored under `screenshots/evaluation-<date>/` and are git-ignored.

Do not commit databases, exports, or screenshots containing personal or organisational information.

### Evaluation artifacts (local only)

After a heuristic evaluation session, the toolkit writes:

| Artifact | Location |
| --- | --- |
| Saved findings and change log | `data/blm.db` |
| Full JSON export | `data/heuristic-evaluations-export.json` |
| Issues table | `data/heuristic-issues-export.csv` |
| Change log table | `data/heuristic-changelog-export.csv` |
| Session screenshots | `screenshots/evaluation-<date>/` |

The in-app **Export issues CSV** and **Export change log CSV** buttons produce the same tables, so the data can also be downloaded straight from the browser.

---

## Study methodology in one screen

- Counterbalanced within-participant design: each participant completes the same five tasks on both interfaces, with alternating order.
- Measures: task success, time on task, errors, assistance, SEQ after each task, SUS per interface, preference and interview answers.
- Results compute completion rate, means, standard deviations, paired t-test, Wilcoxon signed-rank test, and paired Cohen's d from saved sessions only.
- Heuristic evaluation uses Nielsen's ten heuristics with severity 0–4, evidence, proposed fixes, status, and a change log with re-evaluation flags.
- Full protocol, ethics, and analysis notes live in `docs/`.

---

## Documentation

| Document | Contents |
| --- | --- |
| `docs/01-existing-interface-analysis.md` | Observed baseline problems and register |
| `docs/02-data-collection-and-ethics.md` | Data handling and consent |
| `docs/03-requirements-and-specifications.md` | P1–P15 requirements traceability |
| `docs/04-methodology.md` | Study design and procedure |
| `docs/05-navigation-and-flows.md` | Navigation model and task flows |
| `docs/06-heuristic-evaluation.md` | Heuristic review setup |
| `docs/07-usability-test-protocol.md` | Session script |
| `docs/08-results-and-analysis.md` | Analysis plan |
| `docs/09-design-rationale.md` | Design decisions |
| `docs/10-limitations-and-next-steps.md` | Limitations and roadmap |
| `docs/accessibility-report.md` | Automated axe summary (not a conformance claim) |
| `docs/ethics-consent.md` | Consent and ethics text |
| `screenshots/INDEX.md` | Image list and problem traceability |

---

## Notes and limitations

- Content and Forum are honest placeholders in the console; no publishing or moderation backend is implied.
- Seeded users, trades, and analytics are synthetic demo data.
- The baseline intentionally preserves known usability defects; they are documented, not accidental.
- Automated accessibility output is a summary, not a WCAG conformance statement.
