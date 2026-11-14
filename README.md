# BlackLine Matrix

BlackLine Matrix is a local trading dashboard plus a usability redesign prototype. The baseline and console share the SQLite database at `data/blm.db`; study sessions and heuristic records use the same database. The study dataset starts empty.

## Run locally

```bash
npm install
npm run db:seed
npm run dev
```

Open `http://localhost:3000`. Reset and reseed local data with `npm run db:reset`; check seeded aggregates with `npm run verify-seed`.

The local seed creates an administrator account for the protected console: `admin@blacklinematrix.local` / `LocalAdmin123!`. This is a local demo credential; override it with `BLM_LOCAL_ADMIN_EMAIL` and `BLM_LOCAL_ADMIN_PASSWORD` before seeding if needed.

## Routes

- Product: `/`, `/login`, `/register`, `/dashboard`, `/analytics`, `/trades`, `/ai-analysis`, `/resources`, `/forum`, `/profile`
- Existing interface comparison: `/baseline/dashboard`, `/baseline/admin`, `/baseline/analytics`
- Proposed admin console: `/console/dashboard`, `/console/users`, `/console/analytics`, `/console/content`, `/console/forum`, `/console/help`
- Design and research: `/design`, `/wireframes`, `/study`, `/study/session`, `/study/heuristic`, `/study/results`

`npm run screenshots` captures the numbered report images at 1920×1080 and updates the accessibility summary. Start the development server first. See `screenshots/INDEX.md` for the image list and `docs/` for study methodology and requirements.
