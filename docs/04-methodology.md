# Task 1 iv — Methodology

## 1. Chosen Methodology: User-Centered Design (ISO 9241-210)

### What is UCD?

User-Centered Design (UCD) is an iterative design philosophy and process framework codified in the international standard **ISO 9241-210:2019** (*Ergonomics of human-system interaction — Part 210: Human-centred design for interactive systems*). Its core principle is that the design process must be driven by an ongoing understanding of real users, their tasks, their environments, and their goals — not by technology constraints or developer preferences.

The UCD process is explicitly iterative: evaluation findings from one cycle feed directly into the design inputs of the next. This distinguishes it from waterfall models where evaluation occurs only at the end.

### Why UCD Over Alternatives?

| Methodology | Why Not Chosen |
|---|---|
| **Waterfall** | Sequential phases with evaluation only at the end. Usability problems found late are expensive to fix. No iteration mechanism. |
| **Traditional Agile (Scrum)** | Agile focuses on feature delivery in sprints; usability evaluation is typically deferred until after development. The two-week sprint cycle does not align well with multi-participant usability study scheduling. |
| **Participatory Design** | Requires the user (administrator) to be a co-designer. Muhammad Sami ullah has the domain knowledge but is not available to co-design as a full collaborator; his input is captured through observation and contextual inquiry instead. |
| **Activity-Centred Design** | Prioritises the structure of activities over user mental models. Less appropriate here because the problems identified (P1–P15) are predominantly about user perception, error prevention, and learnability — all mental-model concerns. |

**UCD was chosen because:**
1. We have a **real, identifiable user** (Muhammad Sami ullah) with observable behaviour in a real work context. UCD is explicitly designed for this situation.
2. The existing interface already exists; UCD's "understand existing context of use" phase maps directly onto Assignments 1 & 2.
3. The iterative "evaluate → redesign → evaluate" cycle is a perfect fit for the assignment structure: heuristic evaluation → prototype → usability test → report.
4. ISO 9241-210 is the recognised international standard for HCI design processes — appropriate for academic work at this level.

---

## 2. UCD Phases & What Was Done

### Phase 1 — Understand the Context of Use

**Goal:** Develop a thorough understanding of who the users are, what they do, and in what environment.

**Activities completed:**
- **Non-participatory observation** of Muhammad Sami ullah performing routine admin tasks (see `docs/02-data-collection-and-ethics.md`, Method 1)
- **Photographic documentation** of the physical environment and existing interface (Methods 2 & 4)
- **Contextual inquiry** conversations during and after the session (Method 3)
- **Interface artifact analysis**: contrast, sizing, keyboard operability (Method 4)

**Outputs:**
- Problem register P1–P15 (`docs/01-existing-interface-analysis.md`)
- Evidence files in `docs/evidence/`

---

### Phase 2 — Specify User Requirements

**Goal:** Translate contextual findings into measurable, testable requirements.

**Activities completed:**
- Derived measurable user requirements (UR1–UR7) from baseline task observations
- Specified 20 functional requirements (FR1–FR20)
- Specified 10 accessibility requirements (AR1–AR10) against WCAG 2.1 AA
- Built a traceability matrix linking problems → requirements → design features → test tasks

**Outputs:**
- `docs/03-requirements-and-specifications.md`

---

### Phase 3 — Produce Design Solutions

**Goal:** Generate and refine design solutions that address the specified requirements.

**Activities completed:**
- **Low-fidelity wireframes**: sketched and digitised, then captured as PNGs via Playwright at `app/wireframes/page.tsx` → `docs/screenshots/wireframes/`
- **High-fidelity console prototype**: implemented as a Next.js application at `/console/*`, using the design tokens and component specifications from `docs/03`

**Outputs:**
- Wireframe PNGs in `docs/screenshots/wireframes/`
- Hi-fi prototype: `app/console/` routes

---

### Phase 4 — Evaluate Against Requirements

**Goal:** Measure how well the design solutions meet the specified requirements using both expert and user evaluation.

**Activities completed:**
- **Heuristic evaluation**: Expert evaluators applied Nielsen's 10 heuristics to both the baseline and console interfaces using the task scenarios T1–T5 (`docs/07-heuristic-evaluation.md`)
- **Usability testing**: Participants (N=5–8) completed T1–T5 on both interfaces; metrics collected via `/study` toolkit (`docs/08-usability-test-plan.md`)

**Outputs:**
- Heuristic evaluation findings: `/study/heuristic` export + `docs/07-heuristic-evaluation.md`
- Usability test results: `/study/results` export + `docs/09-results-and-comparison.md`

---

### Phase 5 — Iterate

**Goal:** Use evaluation findings to refine the design.

**Activities:**
- Heuristic evaluation findings were reviewed and prioritised by severity
- Each finding was addressed by either modifying an existing component or adding a missing interaction
- Changes were logged in the heuristic evaluation change log (`docs/07-heuristic-evaluation.md` §Change Log)
- The revised prototype was used in the final usability test session

**Outputs:**
- Updated console routes
- Change log in `docs/07`

---

## 3. Mapping to Repository Artifacts

| UCD Phase | Repository Location |
|---|---|
| Phase 1: Understand context of use | `docs/evidence/`, `docs/01-existing-interface-analysis.md`, `docs/02-data-collection-and-ethics.md` |
| Phase 2: Specify requirements | `docs/03-requirements-and-specifications.md` |
| Phase 3: Produce design solutions | `app/wireframes/`, `app/baseline/`, `app/console/`, `docs/06-wireframes-and-prototype.md` |
| Phase 4: Evaluate against requirements | `app/study/`, `docs/07-heuristic-evaluation.md`, `docs/08-usability-test-plan.md` |
| Phase 5: Iterate | Change log in `docs/07`, updated `app/console/` |

---

## 4. Pilot Study Plan

### Purpose of the Pilot

Before the main usability study begins, one **pilot session** is conducted with a person who is not in the main participant pool. The pilot's purpose is to:

1. Test the facilitator script for clarity and correct timing
2. Confirm that the study tool (`/study`) correctly records all metrics
3. Check that the task prompts are unambiguous (no task prompt should tell the participant how to do the task)
4. Identify any technical issues (broken routes, `localStorage` conflicts, Playwright screenshot failures)
5. Calibrate timing estimates (the ≤30-min main session target)

### Pilot Procedure

1. Recruit one person matching the target user profile (some computer literacy, familiarity with admin dashboards)
2. Run the full study session (consent → background → practice → Interface A → Interface B → debrief) using the facilitator script from `docs/08`
3. After the session, review the exported CSV for data integrity (no missing fields, correct participant code)
4. Adjust task prompts, timing, and script as needed
5. Pilot data is **not included** in the main analysis

### Learning Effects

The pilot also allows the facilitator to verify that the **counterbalancing** design is effective: the pilot participant will use Interface A first, so the first real participant should use Interface B first (or vice versa), and alternate from there.

A **practice task** (find the total number of users on any screen) is provided before the first interface in every session. This allows participants to become familiar with the mouse, keyboard, and browser environment before their actions are recorded, reducing the learning-effect confound.
