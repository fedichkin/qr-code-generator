---
id: "R3"
title: "`pointerdown` на «Reset colors» / «Swap colors» не показує пояснення"
layer: "ui"
deps: ["R2"]
acs: ["AC-06", "AC-10"]
files_hint: ["src/features/colors/useCommitOnOutsidePointer.ts", "src/features/colors/ColorSettings.tsx", "src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08.md F3"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R3 — `pointerdown` на «Reset colors» / «Swap colors» не показує пояснення

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08.md` §F3](../_review/review-2026-12-08.md). Acceptance criteria: AC-06, AC-10 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Тест «після `pointerDown` на Reset і до `click` слот порожній» проходить.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
