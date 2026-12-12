---
id: "T18"
title: "Рев'ю R2 (раунд 2): прибрати `screens_states`/`trace_note` з T6 у `tasks.json` і оновити `dod` T6"
layer: "docs"
deps: ["T6"]
blocks: []
acs: []
files_hint: ["docs/features/dot-shape/tasks.json", "docs/features/dot-shape/tasks/t06-wiring-app-dot-shape-settings.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T18 — Рев'ю R2 (раунд 2): прибрати `screens_states`/`trace_note` з T6 у `tasks.json` і оновити `dod` T6

## Origin

Follow-up задача з рев'ю `docs/features/dot-shape/_review/review-2026-12-12.md`, раунд 2, R2 (рішення власника — Fix now).

## Definition of Done

Задачі в `tasks.json` мають лише поля контракту; `dod` T6 (JSON і markdown) каже, що AC-03/06/08 успадковані й доведені в T8/T10/T11. Таблиця станів у тілі T6 лишається. Без змін коду.
