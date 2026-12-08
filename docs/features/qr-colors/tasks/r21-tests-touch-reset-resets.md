---
id: "R21"
title: "Тести дотику на Reset доводять, що скидання відбулося"
layer: "tests"
deps: ["R19"]
acs: ["AC-06"]
files_hint: ["src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08-r4.md R4-G3"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R21 — Тести дотику на Reset доводять, що скидання відбулося

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r4.md` §R4-G3](../_review/review-2026-12-08-r4.md). Acceptance criteria: AC-06 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Тести `[TouchA]` на Reset стартують з `#2a1e16`/`#fcd5b5` і після дотику перевіряють `lastStyle()` = `#000000`/`#ffffff` та виклик `onStyleChange`; випадок «вже стандартна пара» лишається окремим тестом. Мутація `onClick={() => act((s) => s)}` для Reset дає червоний тест.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
