---
id: "R15"
title: "e2e bfcache чекає саме на відновлення"
layer: "tests"
deps: ["R12"]
acs: ["AC-11"]
files_hint: ["e2e/colors-bfcache.spec.ts"]
source: "_review/review-2026-12-08-r2.md R-G6"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R15 — e2e bfcache чекає саме на відновлення

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r2.md` §R-G6](../_review/review-2026-12-08-r2.md). Acceptance criteria: AC-11 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] init-скрипт скидає `__restored` на `pagehide`, тож очікування закінчується лише після `pageshow` відновлення.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
