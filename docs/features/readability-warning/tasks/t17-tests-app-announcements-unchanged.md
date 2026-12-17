---
id: "T17"
title: "Компонентні тести App: відхилений колір (модулі й зіниця) і недійсний hex не змінюють область оголошень (рев'ю F4)"
layer: "tests"
deps: ["T7"]
blocks: []
acs: ["AC-05", "AC-06"]
files_hint: ["src/app/App.test.tsx"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T17 — Компонентні тести App: відхилений колір (модулі й зіниця) і недійсний hex не змінюють область оголошень (рев'ю F4)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (F4; рішення власника — Fix now).

## Definition of Done

`App.test.tsx`: тести AC-05 і AC-06 спостерігають `live(container)` через `MutationObserver` (як тест AC-07) і очікують 0 записів; тест AC-05 також застосовує hex зіниці `#ffffff` на білому фоні — пояснення `pupil-background`, банер і область оголошень без змін.
