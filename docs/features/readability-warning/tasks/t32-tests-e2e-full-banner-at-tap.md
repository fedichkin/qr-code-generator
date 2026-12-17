---
id: "T32"
title: "e2e AC-11: повний банер у момент дотику; AC-09 — перевага згортання біля дій (рев'ю R5-1)"
layer: "tests"
deps: ["T29", "T30"]
blocks: []
acs: ["AC-09", "AC-11"]
files_hint: ["e2e/readability-a11y.spec.ts", "docs/features/readability-warning/spec.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T32 — e2e AC-11: повний банер у момент дотику; AC-09 — перевага згортання біля дій (рев'ю R5-1)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 5, R5-1; рішення власника — Fix now).

## Definition of Done

`e2e/readability-a11y.spec.ts`, тест AC-11 «after a tap that gives 1, 2 and 4 reasons»: одразу після кожного `Swap colors`.tap() і `burgundy.tap()` — на `html` немає `data-warning-collapsed`, а остання причина банера має висоту > 1 px і лежить у межах банера (до будь-якої прокрутки). Перевірка після `scrollTo(0,0)` лишається ізольованою «дотик сам по собі не згортає». Нова перевірка червоніє на мутації «банер завжди згорнутий від хука». AC-09 у spec §5: поки дії завантаження на екрані (кінець сторінки), згорнутий банер має перевагу над повним банером AC-11.
