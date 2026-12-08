---
id: "R2"
title: "Явний Enter застосовує дійсний, але раніше відхилений код"
layer: "ui"
deps: ["R1"]
acs: ["AC-02", "AC-05"]
files_hint: ["src/features/colors/ColorSettings.tsx", "src/features/colors/ColorField.tsx", "src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08.md F2"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R2 — Явний Enter застосовує дійсний, але раніше відхилений код

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08.md` §F2](../_review/review-2026-12-08.md). Acceptance criteria: AC-02, AC-05 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Тест «зміна другого кольору → Enter у полі з відхиленим текстом → колір застосовано» проходить; blur і pointerdown такий текст і далі ігнорують.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
