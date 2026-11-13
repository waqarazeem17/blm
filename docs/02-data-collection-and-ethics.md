# Task 1 ii — Data Collection Methods & Ethics

## 1. Overview

Data for the existing-system analysis (Assignments 1 and 2) was collected using four complementary methods. These methods were chosen to provide triangulated evidence: each method captures a different aspect of the user–interface interaction, and their combined findings are more reliable than any single method alone.

---

## 2. Methods Used

### Method 1 — Direct Observation (Non-Participatory)

**What it is:** The researcher silently observes the administrator performing their regular duties without intervening, suggesting actions, or asking questions during the session. The observer takes field notes.

**How it was applied:**
- The researcher sat beside (or slightly behind) Muhammad Sami ullah during a normal administrative work session.
- A structured observation checklist was used to record events (see §3 below).
- The observer did not interact with the system or suggest any actions.
- Key events recorded: which screen the admin navigated to, how long they spent on each task, moments of hesitation or backtracking, visible expressions of confusion or frustration, and any verbal comments made spontaneously.
- Duration: approximately 45–60 minutes of observed activity.

**Why chosen:** Non-participatory observation captures *natural* behaviour. If the observer interacts, the administrator's behaviour changes (observer effect). This method is particularly effective for identifying workflow inefficiencies that the user themselves may not consciously notice.

**Limitations:** Observer presence may still alter behaviour; single session may not represent all typical tasks.

---

### Method 2 — Photographic Documentation

**What it was used for:**
- Photographs of the **physical environment**: triple-monitor workstation layout, lighting conditions, monitor model and size, keyboard/mouse placement.
- **Screenshots** of the existing BLM interface on each of the three main screens studied.

**How it was applied:**
- Photos taken with a smartphone camera at the observer's desk position (not from directly above, to represent the administrator's true viewing angle).
- Screenshots taken at 1920×1080 (native resolution of the HP VH27 centre monitor) using the Chrome browser's built-in screenshot tool (DevTools → Capture screenshot).
- All files named according to the evidence index (see §6).

**Why chosen:** Photographs provide verifiable, timestamped evidence that cannot be misremembered. Screenshots allow later analysis of exact UI element sizes, contrast ratios, and spatial relationships without relying on memory or verbal description.

**Limitations:** Static images do not capture interaction sequences or timing.

---

### Method 3 — Informal Contextual Inquiry

**What it is:** Semi-structured conversations with the administrator during and after their work session. "Contextual" means the conversation happens in the work environment, not a formal meeting room, so the administrator can point to actual interface elements while discussing them.

**How it was applied:**
- During breaks in the observation, the researcher asked brief clarifying questions: *"What were you looking for there?"*, *"How often do you do that?"*, *"What happened just then?"*
- After the observation, a short informal interview (5–10 minutes) covered: most frequent tasks, most frustrating aspects, workarounds the admin has developed, and wishlist items.
- Notes were recorded in `docs/evidence/observer-notes-session-1.txt`.

**Why chosen:** Observation reveals *what* the user does; contextual inquiry reveals *why*. Without this method, many of the problem-register entries (e.g., P6 — duplicate confusion, P8 — missing health check) would have been classified differently.

**Limitations:** Informal setting means data is not systematic; administrator may understate problems to avoid appearing incompetent.

---

### Method 4 — Interface Artifact Analysis

**What it is:** Systematic examination of the UI's static structure — labels, navigation hierarchy, interaction patterns, visual design properties — without involving the user.

**How it was applied:**
- Each screen was examined for: heading hierarchy, button labelling consistency, colour usage, font sizes (measured with Chrome DevTools), spacing between interactive elements (measured with the CSS box model inspector), and presence/absence of ARIA attributes (inspected via accessibility tree).
- A colour contrast analysis was performed using the WebAIM Contrast Checker against each foreground/background combination found on the screens.

**Why chosen:** Automated and manual inspection of the artifact catches issues (e.g., P10 — font size, P11 — contrast) that observation alone might miss because the administrator has adapted to them.

**Limitations:** Artifact analysis does not reveal which problems actually affect users in practice; must be paired with observation to establish severity.

---

## 3. Data Collection Instruments

### Observation Checklist (Template)

```
Observation Session — BlackLine Matrix Admin Interface
Date: ____________  Start time: ____________  End time: ____________
Observer: ____________  Participant code: ____________

Screen visited | Time entered | Task attempted | Hesitation (Y/N) | Errors observed | Verbal comment
---------------|--------------|----------------|------------------|-----------------|---------------
               |              |                |                  |                 |
```

### Photo Log

```
Photo ID | Filename | Date/Time | Subject | Notes
---------|----------|-----------|---------|------
PH01     | photo-triple-monitor-setup.jpg | | Physical setup | Wide angle
PH02     | photo-interface-overview.jpg   | | Interface on centre monitor | Medium distance
PH03     | admin-dashboard-command-center.jpg | | Screenshot: Command Center | Chrome DevTools
PH04     | admin-dashboard-personnel.jpg      | | Screenshot: Personnel Mgmt | Chrome DevTools
PH05     | admin-dashboard-analytics.jpg      | | Screenshot: Analytics      | Chrome DevTools
```

### Informal Interview Questions

1. Walk me through what you do first when you open the admin panel each day.
2. Which task takes you the longest? Why?
3. Have you ever accidentally done something you didn't mean to? What happened?
4. Is there anything on the screen you ignore entirely? Why?
5. If you could change one thing about the interface, what would it be?
6. How do you currently check whether the system is running correctly?
7. Do you ever use the keyboard shortcuts? Are there any?

---

## 4. Ethics Framework

### Informed Consent

Before the observation session began, Muhammad Sami ullah was verbally informed of:
- The purpose of the study (academic HCI assignment, not commercial)
- What data would be collected (notes, photos, screenshots)
- How the data would be used (problem register, written report)
- His right to refuse or stop at any time

A formal consent procedure is documented in `docs/ethics-consent.md`. For the usability study phase (Assignment 3), all subsequent participants will sign the digital consent form within the application before proceeding.

### Anonymisation Approach

- Usability study participants are assigned codes **P01, P02, …, P08** at enrolment.
- No real names, email addresses, or contact details are stored anywhere in the application or its exports.
- The administrator observed in Assignments 1 and 2 (Muhammad Sami ullah) is named only in the academic context report (this document) with his knowledge and consent. His data does not appear in the usability study dataset.

### Data Storage

| Data type | Storage location | Network exposure |
|---|---|---|
| Observation notes | Local file (`observer-notes-session-1.txt`) | None |
| Photographs | Local device; backed up to researcher's private storage | None |
| Study session metrics (Task 3) | Browser `localStorage` | None — no server calls |
| Exported CSV/JSON | Researcher's local machine | None |

No data leaves the study device over a network. The `localStorage` store is scoped to the study origin (`localhost`) and is not accessible to any third party.

### Right to Withdraw

Participants in the usability study may withdraw at any point during the session. If they withdraw, the facilitator will clear the `localStorage` store for their session code using the study dashboard's "Clear session" function before they leave. Withdrawn data will not appear in any analysis.

### Vulnerable Populations

This study involves **no vulnerable populations**. Participants are adults with general computer literacy recruited from the university community or platform administrator pool. The tasks involve no sensitive personal data, financial transactions, or stressful content.

---

## 5. Evidence Index

The following files are expected in `docs/evidence/`. Items marked **TODO** must be placed there by the student.

| File | Status | Description |
|---|---|---|
| `admin-dashboard-command-center.jpg` | **TODO** | Screenshot of existing Command Center screen |
| `admin-dashboard-personnel.jpg` | **TODO** | Screenshot of existing Personnel Management screen |
| `admin-dashboard-analytics.jpg` | **TODO** | Screenshot of existing Analytics screen |
| `observer-notes-session-1.txt` | **TODO** | Typed-up field notes from observation session |
| `photo-triple-monitor-setup.jpg` | **TODO** | Photograph of triple-monitor workstation |
| `photo-interface-overview.jpg` | **TODO** | Photograph of interface on centre monitor |

> See `docs/evidence/README.md` for file placement instructions.
