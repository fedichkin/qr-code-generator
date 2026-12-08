---
id: "R13"
title: "Канон описує, як Reset/Swap завершують введення"
layer: "docs"
deps: ["R11"]
acs: ["AC-06", "AC-07"]
files_hint: ["docs/features/qr-colors/adr/0002-commit-hex-draft-on-blur-and-outside-pointerdown.md", "docs/features/qr-colors/screens.md", "docs/features/qr-colors/sad.md"]
source: "_review/review-2026-12-08-r2.md R-G4"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R13 — Канон описує, як Reset/Swap завершують введення

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r2.md` §R-G4](../_review/review-2026-12-08-r2.md). Acceptance criteria: AC-06, AC-07 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] ADR-0002 (Правила), screens.md `editing · draft` і `success · reset`, sad.md Flow 4 описують механізм R10/R11.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
