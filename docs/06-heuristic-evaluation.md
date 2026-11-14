# Heuristic evaluation protocol

## Purpose

Evaluate the existing baseline and proposed console against Nielsen's ten usability heuristics. The issue register at `/study/heuristic` accepts evaluator identity, interface, screen, heuristic, severity, description, proposed fix, status and optional screenshot. It starts empty by design.

## Procedure

1. Obtain evaluator consent and record only an evaluator code or non-identifying name.
2. Review each interface independently at the same viewport and seeded demo state.
3. Record one issue per entry, including the observed UI state and a reproducible description.
4. Assign severity from 0 (not a usability issue) to 4 (usability catastrophe); do not infer frequency from severity.
5. Record each implemented change in the change log and mark whether the issue was re-evaluated.
6. Export the issue list and change log as CSV for the report.

## Record status

No evaluator findings are supplied or preloaded. The `/study/heuristic` form and empty-list screenshot document the collection tool, not completed evaluation findings. Add real findings through the form before reporting issue counts or severity totals.
