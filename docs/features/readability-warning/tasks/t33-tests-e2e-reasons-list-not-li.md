---
id: "T33"
title: "e2e AC-11: повний банер доводить список причин, а не висота останньої причини (рев'ю R6-1)"
layer: "tests"
deps: ["T32"]
blocks: []
acs: ["AC-11"]
files_hint: ["e2e/readability-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T33 — e2e AC-11: повний банер доводить список причин, а не висота останньої причини (рев'ю R6-1)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 6, R6-1; рішення власника — Fix now).

## Definition of Done

`e2e/readability-a11y.spec.ts`: у перевірці моменту дотику (`expectOnScreen` у блоці «AC-11: phone») і в ізольованій перевірці після `scrollTo(0,0)` замість висоти `li:last-child` міряється список причин (`ul` банера): висота > 1 px і не 1×1. Перевірки `inside` і атрибута `data-warning-collapsed` лишаються. Нова перевірка червоніє на мутації CSS, що згортає банер від дотику (`:focus` замість `:focus-visible`), — сама, без опори на `inside`.
