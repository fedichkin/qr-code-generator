---
id: "T29"
title: "Правка spec §6 «Сканування телефонами»: модель і версію ОС телефонів для цього кроку не записують (рішення власника 2026-12-14); changelog посилається на правку (рев'ю R6-1)"
layer: "docs"
deps: ["T11"]
blocks: []
acs: ["AC-09"]
files_hint: ["docs/features/eye-style/spec.md", "docs/features/eye-style/changelog.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "todo"
step: "SELECT"
---

# T29 — Правка spec §6 «Сканування телефонами»: модель і версію ОС телефонів для цього кроку не записують (рішення власника 2026-12-14); changelog посилається на правку (рев'ю R6-1)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-14.md`, раунд 6 (рішення власника — Fix now).

## Definition of Done

У `docs/features/eye-style/spec.md` рядок §6 «Сканування телефонами» більше не вимагає записувати модель і версію ОС кожного телефона: власник вирішив їх не записувати (2026-12-14, як у dot-shape). У `docs/features/eye-style/changelog.md` речення про незаписані моделі посилається на цю правку spec. Решта методу (штатні камери, 100%, 10 секунд) не змінена. `pnpm format:check` чистий.
