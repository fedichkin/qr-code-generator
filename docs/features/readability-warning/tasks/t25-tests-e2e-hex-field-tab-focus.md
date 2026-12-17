---
id: "T25"
title: "e2e F6: дійти до поля hex-коду модулів клавішею Tab, а не `.focus()` (рев'ю R2-2)"
layer: "tests"
deps: ["T19", "T24"]
blocks: []
acs: ["AC-09", "AC-11"]
files_hint: ["e2e/readability-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T25 — e2e F6: дійти до поля hex-коду модулів клавішею Tab, а не `.focus()` (рев'ю R2-2)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 2, R2-2; рішення власника — Fix now).

## Definition of Done

`e2e/readability-a11y.spec.ts`, тест «a hex field near the top stays there on focus»: фокус на «Pick module color», `page.keyboard.press('Tab')` → поле hex-коду модулів `toBeFocused()`; верх ≥ 0, низ ≤ 300 px. Тест червоніє зі старим `scroll-padding-top` (з `--warning-height`).
