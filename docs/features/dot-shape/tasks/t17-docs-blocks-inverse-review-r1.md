---
id: "T17"
title: "Рев'ю R1 (раунд 2): обернений `blocks` у T5/T6 і вузли T13–T16 у DAG `_epic.md`"
layer: "docs"
deps: ["T5", "T6"]
blocks: []
acs: []
files_hint: ["docs/features/dot-shape/tasks/t05-ui-dot-shape-settings.md", "docs/features/dot-shape/tasks/t06-wiring-app-dot-shape-settings.md", "docs/features/dot-shape/tasks/_epic.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T17 — Рев'ю R1 (раунд 2): обернений `blocks` у T5/T6 і вузли T13–T16 у DAG `_epic.md`

## Origin

Follow-up задача з рев'ю `docs/features/dot-shape/_review/review-2026-12-12.md`, раунд 2, R1 (рішення власника — Fix now).

## Definition of Done

`blocks` кожного файлу задачі — точне обернення `deps` з `tasks.json` (T5 += T15, T16, T17; T6 += T13, T14, T17, T18, також у «Place in the sequence»); flowchart і таблиця задач `_epic.md` містять T13–T18. Без змін коду.
