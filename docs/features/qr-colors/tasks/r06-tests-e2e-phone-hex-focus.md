---
id: "R6"
title: "e2e: стан `focus · hex-field (phone)`"
layer: "tests"
deps: []
acs: ["AC-09"]
files_hint: ["e2e/colors-a11y.spec.ts"]
source: "_review/review-2026-12-08.md F6"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R6 — e2e: стан `focus · hex-field (phone)`

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08.md` §F6](../_review/review-2026-12-08.md). Acceptance criteria: AC-09 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] e2e на 360×640: фокус у полі hex-коду → `.preview` `static`; blur → `sticky`, прев'ю в межах в'юпорта.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
