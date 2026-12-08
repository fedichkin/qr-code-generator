---
id: "R11"
title: "Клік у проміжок блоку дій або відпускання поза кнопкою застосовує набраний код"
layer: "ui"
deps: ["R10"]
acs: ["AC-02", "AC-08"]
files_hint: ["src/features/colors/useCommitOnOutsidePointer.ts", "src/features/colors/useCommitOnOutsidePointer.test.ts", "src/features/colors/ColorSettings.tsx", "src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08-r2.md R-G2"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R11 — Клік у проміжок блоку дій або відпускання поза кнопкою застосовує набраний код

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r2.md` §R-G2](../_review/review-2026-12-08-r2.md). Acceptance criteria: AC-02, AC-08 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Маркер на кнопках, а не на контейнері; якщо `click` по позначеній кнопці не прийшов, введення завершується; тести «клік у проміжок» і «натиснув і відпустив поза кнопкою» застосовують `#7a1f2b`.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
