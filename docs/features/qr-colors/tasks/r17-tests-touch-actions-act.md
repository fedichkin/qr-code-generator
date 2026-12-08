---
id: "R17"
title: "Тести дотику на Reset/Swap перевіряють, що дія відбулася"
layer: "tests"
deps: ["R16"]
acs: ["AC-06", "AC-07"]
files_hint: ["src/features/colors/ColorSettings.test.tsx"]
source: "_review/review-2026-12-08-r3.md R3-G2"
owner: "Fedichkin Denis"
estimate: "S"
status: "done"
step: "COMMIT"
---

# R17 — Тести дотику на Reset/Swap перевіряють, що дія відбулася

Follow-up task from the review: the problem, the location and the agreed fix are in
[`_review/review-2026-12-08-r3.md` §R3-G2](../_review/review-2026-12-08-r3.md). Acceptance criteria: AC-06, AC-07 in [spec.md](../spec.md) §5.

## Definition of Done

- [ ] Після `[TouchA]` на Reset поле показує стандартну пару (`#000000`/`#ffffff`), після `[TouchA]` на Swap — переставлену пару; `onStyleChange` викликано.
- [ ] `pnpm test`, `pnpm lint`, `pnpm typecheck`, `pnpm format:check` clean; affected e2e specs green
