---
id: "R12"
title: "e2e: Назад без bfcache показує стандартні кольори"
layer: "tests"
deps: []
acs: ["AC-11"]
files_hint: ["e2e/colors-privacy.spec.ts"]
source: "_review/review-2026-12-08-r2.md R-G3"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R12 — e2e: Назад без bfcache показує стандартні кольори

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r2.md` §R-G3](../_review/review-2026-12-08-r2.md). Acceptance criteria: AC-11 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] У стандартному Chromium Back → безумовно `__restored === false` → `expectStandardColours`.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
