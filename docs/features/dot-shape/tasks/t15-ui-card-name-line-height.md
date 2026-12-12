---
id: "T15"
title: "Назва в картці форми з `--line-height-tight` (рев'ю F3)"
layer: "ui"
deps: ["T5"]
blocks: []
acs: []
files_hint: ["src/features/dot-shape/DotShapeSettings.module.css", "e2e/dot-shape-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T15 — Назва в картці форми з `--line-height-tight` (рев'ю F3)

## Origin

Follow-up задача з рев'ю `docs/features/dot-shape/_review/review-2026-12-12.md` (рішення власника — Fix now).

## Definition of Done

`.name` у `DotShapeSettings.module.css` має `line-height: var(--line-height-tight)`; e2e перевіряє обчислену висоту рядка назви; піксельні й CLS e2e зелені.
