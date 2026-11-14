# Task 1 i — Existing Interface Analysis

> **Evidence status:** This analysis was inherited with the project, but its referenced source screenshots, observation notes and photographs are absent from `docs/evidence/`. Treat the environment details and P1–P15 descriptions below as provisional source claims, not independently verified field findings. Do not cite them as completed observation without attaching and reviewing the original evidence.

## 1. Organisation Overview

**BlackLine Matrix (BLM)** is a Pakistani fintech/edtech platform that combines proprietary trading operations with structured education for retail traders. The platform serves:

| Metric | Value |
|---|---|
| Total enrolled students (inherited draft; unverified) | 1,091+ |
| VIP-tier students (inherited draft; unverified) | 493+ |
| Supported platforms | MT4 (MetaTrader 4) and MT5 (MetaTrader 5) |
| AI grading tiers | A, B, C, D, E (automated performance scoring) |
| Primary admin role | Account management, role assignment, analytics monitoring |

The project describes an administrative interface for managing users, monitoring trading performance, and maintaining platform health. The number and identity of administrators, production use, and environment have not been verified from repository evidence.

---

## 2. Study Context

### Target role
- **Role:** Platform administrator, as specified by the project brief
- **Participant profile and experience:** Not supplied in verifiable evidence

### Physical environment
Not documented in the supplied evidence. Collect environment details only if needed and approved for the study.

No physical-environment evidence is currently present.

### Conceptual Model: Mission Control / Fleet Command Center
The existing interface's intended metaphor appears to be a centralised command centre — a single-screen overview of all active system entities. However, this metaphor is only partially realised; several screens break from it and present dense tabular data without clear hierarchy, making it closer to a traditional database admin panel than a true command-and-control cockpit.

---

## 3. Screens Studied

The inherited source analysis describes three screens. Original screenshots are absent, so these descriptions and measurements have not been independently checked against a production interface.

### Screen A — Command Center (Dashboard Overview)
> Original evidence: not supplied.

The landing page after login. Displays aggregate statistics across the platform: total users, active sessions, revenue metrics, and a summary of AI grade distributions. The layout uses a card-based grid. Key observations:

- Metric cards use small font sizes (estimated ~11–12px for secondary labels), making values difficult to scan quickly
- No visible system health indicators (server status, API latency) despite the administrator's stated need to check these regularly
- No search or command shortcut accessible from this screen
- Colour is used inconsistently: some cards use accent colours to indicate status, others do not

### Screen B — Personnel Management (Users / Admin Screen)
> Original evidence: not supplied.

The primary user management screen. Displays all registered users in a dense HTML table. Key observations:

- Table contains all 1,000+ users on a single page (or with minimal pagination controls)
- **Edit** and **Delete** action buttons appear in the same table row, visually adjacent with no spacing buffer
- No visible search bar or filter controls in the initial viewport without scrolling
- Role badges are text-only with no colour differentiation; difficult to scan at speed
- Duplicate user entries (same name, different emails) are indistinguishable at a glance
- The screen title is simply "Admin" — the metaphor breaks here

### Screen C — Analytics Dashboard
> Original evidence: not supplied.

Displays trading performance charts and aggregate statistics for the Demo Trader account (the platform's primary live trading account used as a showcase). Key observations:

- Charts are present but lack accessible alternatives (no "view as table" option)
- AI Grade (A–E) is buried below the fold — requires scrolling to find on most monitor sizes
- Win rate is displayed in a small label alongside other metrics with equal visual weight
- No colour-blind-safe palette used for the charts
- System health / uptime is not shown on this screen either

---

## 4. Problem Register (P1–P15)

The following inherited problem register is the design brief for the prototype. Its descriptions and severity ratings have not been independently validated because the underlying field notes and original screenshots are not in the repository. Severity uses the source draft's Nielsen 0–4 scale and should be confirmed by evaluators.

| ID | Problem | Heuristic / Law Violated | Severity |
|---|---|---|---|
| P1 | Search bar not visible without scrolling on the Personnel screen; users must scroll past the page header to access it | H6 — Recognition over recall; Fitts's Law (target acquisition delay) | 3 |
| P2 | Role badges (ADMIN, MENTOR, TRADER) are plain text with no colour differentiation; impossible to scan a column of 50+ users quickly | H6 — Recognition over recall; Pre-attentive processing | 3 |
| P3 | Edit and Delete action buttons are visually adjacent (< 4px apart) in every table row; Fitts's Law predicts frequent misclicks on Delete when targeting Edit | H5 — Error prevention; Fitts's Law | 4 |
| P4 | No confirmation dialog before Delete; a single misclick permanently removes a user record with no undo | H5 — Error prevention; H3 — User control and freedom | 4 |
| P5 | No undo / undo-toast mechanism after any destructive action | H3 — User control and freedom | 3 |
| P6 | Duplicate user entries (same display name, different emails) are visually identical; administrator cannot distinguish which record to act on without reading the full email column | H6 — Recognition over recall; H1 — Visibility of system status | 3 |
| P7 | AI Grade (A–E) and Win Rate are located below the fold on the Analytics screen; administrator must scroll every time to reach the most frequently consulted metrics | H6 — Recognition over recall; Information hierarchy | 3 |
| P8 | System health / server status is absent from all screens; the administrator has no way to check API connectivity or uptime without leaving the interface | H1 — Visibility of system status | 3 |
| P9 | No keyboard shortcuts or command palette; every action requires mouse navigation through multiple screens | H7 — Flexibility and efficiency of use | 2 |
| P10 | Font sizes on metric card labels are approximately 11–12px; below WCAG 2.1 AA minimum of 12px for body text, and below best-practice 14px for dense data displays | WCAG 1.4.4 — Resize text; WCAG 1.4.3 — Contrast | 3 |
| P11 | Colour contrast of muted secondary text does not reliably meet WCAG 2.1 AA 4.5:1 ratio in several card labels | WCAG 1.4.3 — Contrast (Minimum) | 3 |
| P12 | Charts on the Analytics screen have no text alternative; screen-reader users and users who cannot interpret the visual chart receive no equivalent information | WCAG 1.1.1 — Non-text content; WCAG 1.3.1 — Info and relationships | 3 |
| P13 | No clear visual feedback (toast / banner) on success or failure after performing a user action (role change, status update); the system state changes but the administrator receives no confirmation | H1 — Visibility of system status | 3 |
| P14 | The interface uses inconsistent terminology: the same screen is labelled "Users" in the navigation, "Admin" in the page title, and "Personnel" in internal developer logs; the conceptual model is fragmented | H4 — Consistency and standards | 2 |
| P15 | No role-based access protection visible; the prototype appears to allow any user with the URL to access admin screens; no session expiry or re-authentication prompt observed | H5 — Error prevention; Security heuristic | 3 |

---

## 5. Usability Heuristics Analysis

### Nielsen's 10 Heuristics — Violation Summary

| # | Heuristic | Status | Problems |
|---|---|---|---|
| H1 | Visibility of system status | ❌ Violated | P8, P13 |
| H2 | Match between system and real world | ⚠️ Partial | P14 (terminology mismatch) |
| H3 | User control and freedom | ❌ Violated | P4, P5 |
| H4 | Consistency and standards | ⚠️ Partial | P14 |
| H5 | Error prevention | ❌ Violated | P3, P4, P15 |
| H6 | Recognition rather than recall | ❌ Violated | P1, P2, P6, P7 |
| H7 | Flexibility and efficiency of use | ❌ Violated | P9 |
| H8 | Aesthetic and minimalist design | ⚠️ Partial | Dense tables, inconsistent card colouring |
| H9 | Help users recognise, diagnose, recover from errors | ⚠️ Partial | P13 (no feedback at all, let alone error-specific) |
| H10 | Help and documentation | ➖ N/A | No help system present |

**Most Critical Violations:** H5 (Error Prevention) — Problems P3 and P4 together create a situation where an administrator can permanently delete a user with a single misclick and no recovery path. This is the highest-severity combination in the register.

---

## 6. Accessibility Issues (WCAG 2.1 AA)

| Criterion | Issue | Problem Ref |
|---|---|---|
| 1.1.1 Non-text Content | Charts have no `alt` text or text alternative | P12 |
| 1.3.1 Info and Relationships | Role information conveyed by text only, no semantic markup | P2 |
| 1.4.3 Contrast (Minimum) | Muted text fails 4.5:1 ratio in several labels | P11 |
| 1.4.4 Resize Text | 11–12px labels do not resize gracefully | P10 |
| 2.1.1 Keyboard | No keyboard shortcuts; some table interactions are mouse-only | P9 |
| 2.4.3 Focus Order | No visible focus ring on interactive elements in the action buttons | P3 |
| 3.3.1 Error Identification | No error messaging for failed actions | P13 |

> See `docs/accessibility-report.md` for the full WCAG audit.
