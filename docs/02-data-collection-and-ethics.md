# Data collection plan and ethics

## Evidence status

This document is a protocol and data-handling plan. The repository contains no observer notes, original-interface photos, or completed participant sessions. Statements in the inherited analysis drafts are source claims that need evidence review; they must not be presented as verified observations. The consent form is a template, not proof that anyone consented.

## Methods for future collection

### Observation

With informed consent, observe an administrator completing routine tasks without coaching. Use the checklist below to record route, task, timing, hesitation, errors and participant comments. Record only information approved for the study; do not infer emotion from appearance.

### Interface artifact review

Inspect the supplied interface or a clearly identified baseline replica. Record viewport, route, element, measurement method and issue. Distinguish direct measurements from estimates and verify contrast with a named tool. Do not use the console's screenshots as evidence of the original production interface.

### Contextual inquiry

After task observation, ask neutral questions about goals, labels and workarounds. Record anonymous codes and concise notes; avoid unnecessary personal or account information.

### Comparative usability sessions

Use the consent-first `/study/session` runner and the counterbalanced baseline/console task order in `07-usability-test-protocol.md`. Save only sessions the participant completes. The results route derives analyses only from saved sessions.

## Observation checklist template

```text
Anonymous participant code: __________  Date: __________
Start/end time: __________  Interface and viewport: __________
Task ID: ____  Start: ____  End: ____  Completed: yes / no
Errors or wrong actions: __________  Help requested: __________
Hesitation or backtracking (describe behavior, not inferred emotion): __________
Participant comment (anonymous, optional): __________
Observer notes: __________
```

## Ethics and data handling

- Obtain the applicable institutional or course approval before recruiting or collecting data.
- Explain purpose, recording, storage, withdrawal and intended use; obtain explicit consent before beginning.
- Participation is voluntary. Use anonymous participant codes; do not enter real names, emails or contact details in the study toolkit.
- Do not conduct real financial transactions. Seeded accounts and trading records are synthetic demo content.
- Study sessions and evaluator records are stored locally in SQLite at `data/blm.db` through same-origin API routes. This is local development storage, not a claim that data has no network exposure in a deployed environment.
- Exports are CSV, JSON or Markdown. Store exports only in an approved location, restrict access and delete them according to the approved retention plan.
- A participant may stop at any time. If a completed session must be withdrawn, identify it by anonymous code and remove it from the local database before analysis/export; document the deletion without retaining answers.

## Evidence inventory

`docs/evidence/` currently contains only this inventory. Add original evidence only when it exists and has been collected with consent. The generated files in the root `screenshots/` folder document the implementation and are not participant or original-system evidence.

| Evidence | Status |
|---|---|
| Original interface screenshots | Not supplied |
| Physical workspace photographs | Not supplied; collect only if approved and necessary |
| Observation notes | Not supplied |
| Heuristic findings | Empty until an evaluator records findings in `/study/heuristic` |
| Participant sessions | None; `/study/results` correctly shows an empty state |
