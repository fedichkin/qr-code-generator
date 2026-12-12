---
id: "T13"
title: "Закрити розрив трасованості з рев'ю F1: AC-03/06/08 і пропущені стани screens.md у T6, AC-05 — у tracker.md"
layer: "docs"
deps: ["T6"]
blocks: []
acs: ["AC-03", "AC-05", "AC-06", "AC-08"]
files_hint: ["docs/features/dot-shape/tasks.json", "docs/features/dot-shape/tasks/t06-wiring-app-dot-shape-settings.md", "docs/features/dot-shape/tasks/tracker.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T13 — Закрити розрив трасованості з рев'ю F1: AC-03/06/08 і пропущені стани screens.md у T6, AC-05 — у tracker.md

## Origin

Follow-up задача з рев'ю `docs/features/dot-shape/_review/review-2026-12-12.md` (рішення власника — Fix now).

## Definition of Done

`tasks.json` і файл T6 заявляють AC-03/06/08 та стани `empty · demo`, `editing · hex-draft`, `error · too-long`, `restored · bfcache`, `success · downloaded`, `focus · touch (phone)`; `tasks/tracker.md` пояснює, що AC-05 покривають T9 і ручні скани перед ship. Без змін коду.
