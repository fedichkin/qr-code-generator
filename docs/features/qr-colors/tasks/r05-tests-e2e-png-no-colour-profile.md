---
id: "R5"
title: "e2e: PNG без вбудованого колірного профілю"
layer: "tests"
deps: []
acs: ["AC-08"]
files_hint: ["e2e/colors-download.spec.ts", "e2e/support/download.ts"]
source: "_review/review-2026-12-08.md F5"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R5 — e2e: PNG без вбудованого колірного профілю

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08.md` §F5](../_review/review-2026-12-08.md). Acceptance criteria: AC-08 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Тести PNG у `colors-download.spec.ts` перевіряють відсутність чанків `iCCP`, `gAMA`, `cHRM`.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
