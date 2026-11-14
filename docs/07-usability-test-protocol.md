# Comparative usability test protocol

## Study design

Use a within-participant comparison of the baseline (`/baseline/*`) and redesign (`/console/*`). The runner counterbalances interface order by anonymous participant code and records task timing, completion, success, errors, help requests, SEQ ratings, SUS responses and post-test interview answers. Consent is required before participant details are collected.

## Tasks

| ID | Participant goal | Success evidence |
|---|---|---|
| T1 | Change Malik Wassam's role to Mentor | Target account has Mentor role |
| T2 | Find a Demo Trader account and lock it | Intended account is Locked |
| T3 | Find the AI Grade and win rate | Both values are identified |
| T4 | Check system health | Overall and service states are identified |
| T5 | Safely remove the zero-trade Demo Trader duplicate | Correct account is deleted after confirmation; undo is available |

The facilitator keeps health state consistent across interfaces and avoids coaching. Record assistance, wrong-row actions, off-task navigation and failed task checks using the runner's event log and facilitator notes.

## Ethics and data handling

Use anonymous codes; do not enter names, emails or other identifying information. Participation is voluntary and may be withdrawn. Session data remains local in `data/blm.db`; export only the records needed for analysis and store exports according to the approved study plan. See `ethics-consent.md` and `02-data-collection-and-ethics.md`.

## Record status

No participants have been entered. This protocol and its sample screenshots are not evidence that a session took place.
