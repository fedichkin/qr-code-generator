---
id: "R7"
title: "e2e: шлях bfcache в AC-11 виконується"
layer: "tests"
deps: []
acs: ["AC-11"]
files_hint: ["e2e/colors-privacy.spec.ts"]
source: "_review/review-2026-12-08.md F7"
owner: "Fedichkin Denis"
estimate: "S"
status: "todo"
step: "—"
---

# R7 — e2e: шлях bfcache в AC-11 виконується

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08.md` §F7](../_review/review-2026-12-08.md). Acceptance criteria: AC-11 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Тест вмикає bfcache і безумовно перевіряє `restored === true`.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
