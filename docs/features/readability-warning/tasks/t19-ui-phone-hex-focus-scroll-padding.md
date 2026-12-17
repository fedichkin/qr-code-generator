---
id: "T19"
title: "Телефон: поки фокус у текстовому полі, `scroll-padding-top` без висоти банера й прев'ю (рев'ю F6)"
layer: "ui"
deps: ["T8", "T11"]
blocks: ["T22", "T25", "T27"]
acs: ["AC-09", "AC-11"]
files_hint: ["src/app/App.module.css", "e2e/readability-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T19 — Телефон: поки фокус у текстовому полі, `scroll-padding-top` без висоти банера й прев'ю (рев'ю F6)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (F6; рішення власника — Fix now).

## Definition of Done

`App.module.css`: на `< 48rem`, коли текстове поле у фокусі, `html` має `scroll-padding-top` без `--warning-height` і без висоти відкріпленого прев'ю. e2e на 360×640 з 4 причинами: Tab (клавіатурою) до поля hex-коду → поле у верхніх 300 px в'юпорта. Решта e2e розкладки зелена.
