---
id: "T22"
title: "Прибрати зайві явні `, 0` у `eyeProbe` і повторну перевірку контрольних точок PNG в `e2e/eye-style-download.spec.ts` (рев'ю R2-1)"
layer: "tests"
deps: ["T10", "T20"]
blocks: []
acs: ["AC-08"]
files_hint: ["e2e/eye-style-download.spec.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "XS"
status: "done"
step: "COMMIT"
---

# T22 — Прибрати зайві явні `, 0` у `eyeProbe` і повторну перевірку контрольних точок PNG в `e2e/eye-style-download.spec.ts` (рев'ю R2-1)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md`, раунд 2 (рішення власника — Fix now).

## Definition of Done

В `e2e/eye-style-download.spec.ts` немає явного аргументу `tolerance = 0` для `eyeProbe` (діє значення за замовчуванням), а перевірку «exact control points» для PNG, яка повторює цикл прев'ю / SVG / PNG, прибрано. Сила перевірок не змінюється: цикл перевіряє PNG точно. `pnpm test:e2e` для набору зелений.
