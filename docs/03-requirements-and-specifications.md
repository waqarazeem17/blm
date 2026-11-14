# Task 1 iii — Requirements & Specifications

> These are project requirements and prototype checks. P1–P15 descriptions are inherited source claims whose original observation evidence is absent; they should be validated before reporting research findings.

## 1. User Requirements (Measurable Targets)

The following user requirements are stated as measurable performance targets. Each target was derived from the observed baseline behaviour recorded during Assignments 1 and 2. The baseline values represent typical performance on the *existing* interface under normal conditions.

| Req ID | Task | Console Target | Baseline (Existing) | Metric |
|---|---|---|---|---|
| UR1 | **T1 — Change user role** (Change Malik Wassam to Mentor) | Complete in ≤30 seconds with ≤1 error | >60 seconds, >2 errors | Time on task (s), error count |
| UR2 | **T2 — Lock account** (Lock Demo Trader account) | Complete in ≤25 seconds with ≤1 error | >45 seconds, >3 errors | Time on task (s), error count |
| UR3 | **T3 — Find analytics** (Find AI Grade and Win Rate) | Complete in ≤20 seconds | >40 seconds | Time on task (s) |
| UR4 | **T4 — Health check** (Check system health status) | Complete in ≤10 seconds with no scrolling required | >30 seconds, requires scroll | Time on task (s), scroll events |
| UR5 | **T5 — Remove duplicate** (Delete duplicate Demo Trader account) | Zero accidental deletions | At risk (no confirmation dialog) | Accidental deletion count |
| UR6 | **SUS Score** | Console mean SUS ≥80 (grade: Good) | Expected <60 (grade: Poor) | SUS score (0–100) |
| UR7 | **Error prevention** | Zero accidental deletions in console across all study sessions | Multiple risk events observed | Accidental deletion count |

> **Rationale for targets:** UR1–UR4 targets represent approximately 50% reduction in time, consistent with well-established usability improvement benchmarks for redesigned interfaces. UR5 and UR7 target absolute zero because the consequence of accidental deletion is data loss with no recovery path in the baseline system.

---

## 2. Functional Requirements (FR1–FR20)

### Authentication & Access

| ID | Requirement | Priority |
|---|---|---|
| FR1 | The system shall provide a login screen at `/login` and authenticate registered accounts using their stored password hash. | Must |
| FR2 | The system shall maintain a signed HTTP-only session cookie. Direct access to `/console/*` shall require an authenticated ADMIN role; other protected product routes require a valid session. | Must |

### User Management

| ID | Requirement | Priority |
|---|---|---|
| FR3 | The system shall display all registered users in a searchable, filterable table at `/console/users`. | Must |
| FR4 | The system shall support role changes via a dropdown without leaving the users table. Baseline and console changes shall persist through the shared SQLite-backed API and appear in both interfaces. | Must |
| FR5 | The system shall support account status toggling (ACTIVE → LOCKED, LOCKED → ACTIVE) via a dedicated button, with a confirmation prompt. | Must |
| FR6 | The system shall support user deletion with a confirmation dialog that names the user and their email, and requires explicit acknowledgement before proceeding. | Must |
| FR7 | The system shall provide a 10-second undo toast after any destructive action (deletion or status change). The action shall be reversible within the undo window. | Must |
| FR8 | The system shall detect and surface duplicate user entries (same display name, different emails) via a "Show duplicates only" filter toggle. | Must |
| FR9 | The system shall protect the system administrator account (user ID `u1`) from deletion or demotion to a lower role. | Must |
| FR10 | The system shall support search by name, email, and role across all user records with results appearing in real time (debounced ≤300ms). | Must |

### Analytics

| ID | Requirement | Priority |
|---|---|---|
| FR11 | The system shall display the AI Grade (A–E), Win Rate (%), Net P&L, and Profit Factor as top-of-page summary cards on the Analytics screen, visible without scrolling at 1080p. | Must |
| FR12 | All charts on the Analytics screen shall have a "View as table" toggle that presents the same data in an accessible HTML table. | Must |
| FR13 | The system shall display a Max Drawdown value and an indicator of the worst drawdown period. | Should |

### Health & Status

| ID | Requirement | Priority |
|---|---|---|
| FR14 | The system shall display a system health indicator (health popover) accessible from the console header without navigating away from the current screen. | Must |
| FR15 | The health indicator shall show: overall status (Operational / Degraded / Down), response time (ms), database status, and cache status. | Must |

### Navigation & Command Palette

| ID | Requirement | Priority |
|---|---|---|
| FR16 | The system shall provide a command palette (triggered by `Ctrl+K` / `Cmd+K`) that allows the administrator to navigate to any screen and perform common user actions by typing. | Must |
| FR17 | The command palette shall include keyboard navigation (↑↓ to select, Enter to execute, Esc to dismiss). | Must |

### Accessibility

| ID | Requirement | Priority |
|---|---|---|
| FR18 | All interactive elements shall be keyboard-operable and shall display a visible focus indicator (≥2px outline). | Must |
| FR19 | The system shall include a skip-to-content link as the first focusable element on every page. | Must |

### Study Toolkit & Export

| ID | Requirement | Priority |
|---|---|---|
| FR20 | The system shall provide a study management interface at `/study` for participant management, task assignment, metric collection (time, errors, SEQ, SUS), and CSV/JSON export. | Must |

---

## 3. Non-Functional Requirements

### Performance
- Page load time (Time to Interactive): ≤3 seconds on a 4G-equivalent throttled connection (Chrome DevTools: "Fast 3G").
- Search debounce: ≤300ms after last keystroke before results update.
- Command palette open latency: ≤100ms.

### Accessibility
- Conform to **WCAG 2.1 Level AA** across all pages.
- See AR1–AR10 below and `docs/accessibility-report.md`.

### Responsiveness
- Target viewport range: **1366px – 1920px+** (desktop/laptop monitors).
- Minimum supported width: 1024px (narrow laptop).
- Mobile layout is not required for this administrative interface.

### Browser Support
- Primary: Google Chrome (latest stable)
- Secondary: Mozilla Firefox (latest stable)
- Not required: Internet Explorer, Safari (unless specified by supervisor)

---

## 4. Design Specifications

### Colour Tokens

| Token | Hex | Usage | WCAG Contrast on Background |
|---|---|---|---|
| `--bg` | `#0B0D17` | Page background | — |
| `--surface` | `#12152A` | Card / panel background | — |
| `--border` | `#23274A` | Borders, dividers | — |
| `--text` | `#E6E8F5` | Primary body text | ~15:1 ✓ AA |
| `--muted` | `#A3A8C7` | Secondary / helper text | ~6.1:1 ✓ AA |
| `--accent-violet` | `#6366F1` | Accent, interactive elements, focus rings | ~3.8:1 — decorative use only; pair with `--text` for text |
| `--success` | `#10B981` | Positive status, ACTIVE badge | ~6.4:1 ✓ AA |
| `--warning` | `#F59E0B` | Warning status, PENDING badge | ~8.9:1 ✓ AA |
| `--danger` | `#EF4444` | Destructive actions, LOCKED badge, error states | ~5.6:1 ✓ AA |

### Typography

| Property | Value |
|---|---|
| Base font size | 16px |
| Minimum font size | 12px (never below — WCAG 1.4.4) |
| Display font | Space Grotesk |
| Body font | Inter |
| Mono font | JetBrains Mono (code, IDs) |
| Line height | 1.5 (body), 1.2 (headings) |

### Spacing

- Base grid unit: **8px**
- All margins, paddings, and gaps are multiples of 8px: 4px (half-unit, exception only), 8px, 16px, 24px, 32px, 48px, 64px.

### Component Specifications

| Component | Specification |
|---|---|
| Interactive button (touch target) | Minimum **44×44px** (WCAG 2.5.5 — Target Size) |
| Spacing between adjacent action buttons | Minimum **8px** (reduces Fitts's Law risk) |
| Destructive actions (Delete) | Placed in a secondary "More" menu, not inline with primary actions |
| Border radius — controls | 8px |
| Border radius — cards | 12px |
| Focus ring | 2px solid `--accent-violet`, 2px offset |

---

## 5. Accessibility Requirements (AR1–AR10)

| ID | Requirement | WCAG Criterion |
|---|---|---|
| AR1 | All text and UI components shall meet a minimum contrast ratio of **4.5:1** (normal text) or **3:1** (large text ≥18pt / bold ≥14pt) against their background. | 1.4.3 Contrast (Minimum) |
| AR2 | Information conveyed by colour shall also be conveyed by **at least one other means** (icon, text label, pattern). No status shall rely on colour alone. | 1.4.1 Use of Colour |
| AR3 | All interactive elements shall be operable by **keyboard alone**, with a logical tab order and no keyboard traps (except modals — trapped with Esc to dismiss). | 2.1.1 Keyboard |
| AR4 | All clickable/tappable elements shall have a minimum touch target size of **44×44px** with ≥8px spacing between adjacent targets. | 2.5.5 Target Size |
| AR5 | The page structure shall use **semantic HTML5 landmarks**: `<header>`, `<nav>`, `<main>`, `<footer>`. Headings shall follow a logical hierarchy (h1→h2→h3). All form controls shall have associated `<label>` elements. | 1.3.1 Info and Relationships |
| AR6 | Animations and transitions shall **respect `prefers-reduced-motion`**: when the media query is active, all scroll animations (Lenis), entrance animations (Framer Motion), and transitions shall be disabled or reduced to instant. | 2.3.3 Animation from Interactions (AAA, recommended) |
| AR7 | The base font size shall be **16px** and the page shall be resizable to **200%** without loss of content or functionality. No text shall appear below 12px at 100% zoom. | 1.4.4 Resize Text |
| AR8 | All charts shall provide a **text alternative**: `role="img"` + `aria-label` on the chart container, plus a "View as table" toggle that renders the same data as an HTML `<table>`. | 1.1.1 Non-text Content |
| AR9 | The interface shall use a **dark theme** as default (`--bg #0B0D17`). The dark theme shall not reduce contrast; all foreground colours shall be verified against the dark background. | 1.4.3 Contrast (Minimum) |
| AR10 | All confirmation dialogs and error messages shall **name the entity being acted upon** and **state the consequence** (e.g., "Demo Trader (demo.trader2@blm.trader) will be permanently deleted. This cannot be undone."). | 3.3.1 Error Identification; 3.3.3 Error Suggestion |

---

## 6. Traceability Matrix

This matrix maps each identified problem (P1–P15) to the functional requirement that addresses it, the design decision that implements it, and the study task that tests it.

| Problem | Requirement(s) | Design Feature | Test Task |
|---|---|---|---|
| P1 — Search not visible | FR10 | Persistent search bar always visible at top of users table, no scroll needed | T1, T5 |
| P2 — Role badges unreadable | FR3 | Colour-coded role badges: ADMIN=violet, MENTOR=success, TRADER=muted | T1 |
| P3 — Edit/Delete adjacent | FR6 | Delete moved to secondary "More (…)" menu; Edit is the only primary action | T2, T5 |
| P4 — No delete confirmation | FR6, FR7 | Full confirmation dialog with user name + email + typed confirmation | T5 |
| P5 — No undo | FR7 | 10-second undo toast after all destructive actions | T5 |
| P6 — Duplicate confusion | FR8 | "Show duplicates" filter toggle surfaces duplicate name groups | T5 |
| P7 — Key metrics below fold | FR11 | AI Grade, Win Rate, Net P&L, Profit Factor as above-the-fold summary cards | T3 |
| P8 — No health check | FR14, FR15 | Health popover in console header, always accessible | T4 |
| P9 — No keyboard shortcuts | FR16, FR17 | Command palette (`Ctrl+K`), full keyboard navigation | T1–T5 (efficiency) |
| P10 — Font too small | AR7, FR3 | Minimum 16px base, 14px minimum for table content | All |
| P11 — Contrast failure | AR1 | All tokens verified ≥4.5:1; `--accent-violet` used for decoration only | All |
| P12 — Charts inaccessible | AR8, FR12 | `aria-label` on charts + "View as table" toggle | T3 |
| P13 — No success feedback | FR4, FR5, FR6 | Toast notifications for all state changes (success + error) | T1, T2, T5 |
| P14 — Inconsistent labels | H4 fix | Consistent terminology: "Users" everywhere (nav, page title, breadcrumb) | T1 |
| P15 — No auth protection | FR1, FR2 | Route guard: unauthenticated → redirect to `/login` | All |
