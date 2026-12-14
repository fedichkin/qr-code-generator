---
id: "T36"
title: "Changelog: причина червоного Linux-прогону — еталони AC-01 лише для macOS і надто сувора умова AC-13 «картка на екрані», а не «два надто суворі тести» (рев'ю R7-3)"
layer: "docs"
deps: ["T30"]
blocks: []
acs: ["AC-01", "AC-13"]
files_hint: ["docs/features/eye-style/changelog.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T36 — Changelog: причина червоного Linux-прогону — еталони AC-01 лише для macOS і надто сувора умова AC-13 «картка на екрані», а не «два надто суворі тести» (рев'ю R7-3)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-14.md`, раунд 7 (рішення власника — Fix now).

## Definition of Done

У `docs/features/eye-style/changelog.md` речення про попередній Linux-прогін каже: еталони AC-01 були зняті лише на macOS, а умова тесту AC-13 «картка на екрані» не допускала субпіксельного округлення; тепер еталони окремо для кожної ОС, а умова допускає 1 px (посилання на fix-record). Текст не стверджує, що перевірку AC-01 пом'якшено. `pnpm format:check` чистий.
