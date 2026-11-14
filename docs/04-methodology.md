# User-centered design methodology

## Method

The project uses an iterative user-centered design structure: understand the context, specify requirements, design the prototype, evaluate it, then revise it. This is an appropriate structure for comparing an inherited administrative interface description with an improved prototype. It does not imply that user research has already occurred.

## Phase status

| Phase | Project artifact | Evidence status |
|---|---|---|
| Understand context | `01-existing-interface-analysis.md`, `02-data-collection-and-ethics.md` | Problem register is inherited; original screenshots, field notes and participant evidence are absent and findings remain provisional |
| Specify requirements | `03-requirements-and-specifications.md` | Requirements and P1–P15 traceability are design inputs, not measured outcomes |
| Produce design | `/wireframes`, `/design`, `/baseline/*`, `/console/*` | Implemented and documented in numbered screenshots |
| Heuristic evaluation | `/study/heuristic`, `06-heuristic-evaluation.md` | Collection tool and protocol are ready; no evaluator findings are recorded |
| Usability testing | `/study/session`, `07-usability-test-protocol.md` | Consent-first collection tool is ready; no participant sessions are recorded |
| Analyze and iterate | `/study/results`, `08-results-and-analysis.md`, `09-design-rationale.md` | Results page is empty until completed sessions are saved; prototype decisions are documented without claiming measured improvement |

## Evaluation method

The heuristic protocol asks evaluators to inspect each interface independently, record one reproducible issue per finding and assign a 0–4 severity with a justification. The participant study uses a within-participant baseline/console comparison with counterbalanced order, five tasks, SEQ, SUS and a short interview. The facilitator should keep health state and viewport consistent and avoid coaching.

Task success, timing, assistance and errors are collected by the runner. Statistical comparisons and qualitative summaries are computed only from saved sessions. Small samples are exploratory; report sample size, missing data and limitations with results. Seeded account/trade values are synthetic prototype content and must not be analyzed as participant or production data.

## Accessibility and implementation checks

Playwright captures the required screens at 1920×1080 and runs axe checks on selected pages/states. `docs/accessibility-report.md` records automated findings and scope. These checks do not establish WCAG conformance; manual keyboard, zoom, contrast and assistive-technology review remains necessary.

## Iteration record

Implemented changes and the P1–P15 mapping are documented in `03-requirements-and-specifications.md` and `09-design-rationale.md`. The heuristic change log at `/study/heuristic` is intentionally empty until an evaluator records a finding and a corresponding revision. No completed evaluation or final participant session is claimed.
