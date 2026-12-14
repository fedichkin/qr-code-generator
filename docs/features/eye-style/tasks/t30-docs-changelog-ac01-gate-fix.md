---
id: "T30"
title: "Changelog: AC-01 «піксель у піксель … в тому самому браузері на тій самій ОС» замість «байт у байт», дата гейту 2026-12-14, посилання на fix-record і зелений CI-прогін 49262377058 (рев'ю R6-2)"
layer: "docs"
deps: ["T29"]
blocks: []
acs: ["AC-01"]
files_hint: ["docs/features/eye-style/changelog.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "todo"
step: "SELECT"
---

# T30 — Changelog: AC-01 «піксель у піксель … в тому самому браузері на тій самій ОС» замість «байт у байт», дата гейту 2026-12-14, посилання на fix-record і зелений CI-прогін 49262377058 (рев'ю R6-2)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-14.md`, раунд 6 (рішення власника — Fix now).

## Definition of Done

У `docs/features/eye-style/changelog.md` про `Square` × `Square` написано «піксель у піксель збігається з PNG збірки до кроку в тому самому браузері на тій самій ОС», а не «байт у байт». У тому числі в рядку AC-01 розділу «Перевірено перед ship». Гейт датовано 2026-12-14. Є посилання на `_fixes/2026-12-14-linux-e2e-subpixel.md` (еталони окремо для кожної ОС) і на зелений CI PR #5, run 49262377058 (e2e 465 passed). `pnpm format:check` чистий.
