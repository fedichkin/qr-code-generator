---
id: "R4"
title: "e2e: PNG під поясненням AC-05 несе останню застосовану пару"
layer: "tests"
deps: []
acs: ["AC-08"]
files_hint: ["e2e/colors-flows.spec.ts"]
source: "_review/review-2026-12-08.md F4"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R4 — e2e: PNG під поясненням AC-05 несе останню застосовану пару

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08.md` §F4](../_review/review-2026-12-08.md). Acceptance criteria: AC-08 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Тест `colors-flows.spec.ts` під поясненням AC-05 перевіряє і SVG, і PNG.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
