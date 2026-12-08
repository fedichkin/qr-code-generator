---
id: "R10"
title: "Дотик по Reset/Swap не показує пояснення"
layer: "ui"
deps: ["R9"]
acs: ["AC-06", "AC-07", "AC-09", "AC-10"]
files_hint: ["src/features/colors/useCommitOnOutsidePointer.ts", "src/features/colors/useCommitOnOutsidePointer.test.ts", "src/features/colors/ColorField.tsx", "src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08-r2.md R-G1"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R10 — Дотик по Reset/Swap не показує пояснення

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r2.md` §R-G1](../_review/review-2026-12-08-r2.md). Acceptance criteria: AC-06, AC-07, AC-09, AC-10 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Прапорець «кнопка сама завершує введення» живе до `click`, `pointercancel` або наступного `pointerdown`, а не до `pointerup`; тест `[TouchA]` на Reset і Swap: слот жодного разу не отримує тексту.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
