# Participant Consent Form

> **Template only:** The investigator and study-period fields below are placeholders. This form has not been signed, and no participant session has been collected in this project. Obtain the required course/institutional approval, complete the fields and confirm the data-handling plan before using it.

**Study Title:** Usability Evaluation of Administrative Interface — BlackLine Matrix Platform

**Institution:** Bahria University Karachi
**Course:** AIC-411 — Human-Computer Interaction & Computer Graphics
**Principal Investigator:** \[Student Name\] — \[Student ID\] — \[student.email@student.bahria.edu.pk\]
**Study Period:** \[Semester / Date Range\]

---

## 1. Purpose of the Study

You are being invited to participate in a usability study of a redesigned administrative interface for the BlackLine Matrix (BLM) trading education platform. The purpose of this study is to evaluate whether the redesigned interface (the "console") improves the efficiency, accuracy, and satisfaction of administrative tasks when compared to the existing interface (the "baseline").

This research is conducted to fulfil the requirements of **Assignment 3 — Usability Testing** in AIC-411 and does not involve any commercial deployment of the software.

---

## 2. What Participation Involves

If you agree to participate, you will be asked to:

1. **Complete a brief background questionnaire** (approximately 2–3 minutes) covering your familiarity with administrative dashboards and computers in general. No personally identifying information (name, national ID, contact details) will be collected.
2. **Complete a practice task** (approximately 5 minutes) to familiarise yourself with the interface before the study begins. Your practice data will not be recorded.
3. **Complete five (5) task scenarios** on each of the two interface versions (the baseline and the redesigned console), in a counterbalanced order. Each task involves a realistic administrative action such as changing a user's role, locking an account, or finding analytics data. You will be asked to think aloud as you work.
4. **Complete short rating scales** after each task (Single Ease Question, 1–7) and after each interface (System Usability Scale, 10 items).
5. **Answer a few brief interview questions** about your experience and preferences.

**Estimated total duration:** 30–45 minutes.

---

## 3. Procedures

| Phase | Activity | Duration |
|---|---|---|
| Consent & Background | This form + questionnaire | ~5 min |
| Practice task | One warm-up task (not recorded) | ~5 min |
| Interface A | 5 tasks + SEQ ratings + SUS | ~15 min |
| Interface B | 5 tasks + SEQ ratings + SUS | ~15 min |
| Debrief | Preference question + interview | ~5 min |

The session will be conducted on a designated study laptop running Google Chrome. The interfaces are web-based prototypes; no actual trading accounts, real financial data, or external networks are involved.

---

## 4. Risks and Discomforts

Participation in this study involves **minimal risk**. Specifically:

- **No personal trading data** is used. All data displayed in the interfaces is synthetic (randomly generated names, placeholder trade figures).
- The interfaces are **prototypes only** and are not connected to any live BLM system.
- You may feel mild frustration if a task proves difficult. You are free to skip or abandon any task at any time without penalty.
- The session will not be video-recorded. Screen events and task metrics (time, clicks, errors) are logged automatically by the prototype software.

---

## 5. Voluntary Participation

**Participation is entirely voluntary.** You may:

- Decline to participate before the study begins.
- Withdraw at any point during the session without giving a reason and without any negative consequence.
- Ask to have your session data deleted after the session ends (before you leave the room).

Declining or withdrawing will have **no effect** on your academic standing, relationship with the university, or any other interests.

---

## 6. Data Collection, Storage, and Anonymity

| Item | Detail |
|---|---|
| **Participant codes** | Each participant is assigned an anonymous code (P01, P02, …). **No real names are stored.** |
| **Data storage** | In-progress interaction events may be held in browser storage. Completed sessions are sent to the same-origin local API and stored in SQLite at `data/blm.db`. This describes local development only; deployment changes network exposure. |
| **Export** | At the end of the study, the facilitator may export a CSV/JSON file from the study dashboard for analysis. This export contains only participant codes and task metrics. |
| **Access** | Only the principal investigator (and supervising faculty, if required) will access the raw data. |
| **Retention** | Data will be retained for the duration of the academic semester and then deleted from the device. |
| **Publication** | Aggregated, anonymised results may be included in the written assignment report. No individual results will be attributed to any person. |

**Anonymity:** The study tool requests an anonymous participant code and does not request names or contact details. Avoid entering identifying details in free-text answers. The investigator may be able to associate a session with its code; do not promise absolute anonymity if the recruitment or code assignment process could identify a participant.

**Confidentiality:** The coded data will be treated as confidential. It will not be shared with BLM management or any third party.

---

## 7. Contact Information

If you have questions about this study before, during, or after participation, please contact:

**Principal Investigator:**
\[Student Name\]
Email: \[student.email@student.bahria.edu.pk\]

**Course Supervisor / Faculty:**
\[Supervisor Name\]
Department of Computer Science, Bahria University Karachi
Email: \[supervisor.email@bahria.edu.pk\]

---

## 8. Agreement / Digital Consent

By proceeding to the study tasks (clicking **"I Agree and Begin"** in the application), you confirm that:

- [ ] You have read and understood this consent form.
- [ ] You have had the opportunity to ask questions.
- [ ] You are voluntarily agreeing to participate.
- [ ] You understand you may withdraw at any time.
- [ ] You understand that no names are stored and your data is anonymous.

---

*This consent form is implemented digitally inside the study application (`/study` route). A printable copy is available in this file for reference.*

*Document version: 1.0 — AIC-411 HCI Assignment 3*
