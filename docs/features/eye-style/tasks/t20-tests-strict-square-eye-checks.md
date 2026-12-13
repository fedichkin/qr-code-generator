---
id: "T20"
title: "Повернути точні перевірки квадратних очей у старих e2e-наборах і `tolerance = 0` за замовчуванням в `eyeProbe` (рев'ю F5)"
layer: "tests"
deps: ["T9"]
blocks: []
acs: ["AC-01", "AC-08"]
files_hint: ["e2e/support/eyes.ts", "e2e/dot-shape-download.spec.ts", "e2e/download.spec.ts", "e2e/colors-download.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T20 — Повернути точні перевірки квадратних очей у старих e2e-наборах і `tolerance = 0` за замовчуванням в `eyeProbe` (рев'ю F5)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md` (рішення власника — Fix now).

## Definition of Done

У `dot-shape-download`, `download`, `colors-download` (лише квадратні очі) знову діють попіксельна перевірка кожної клітинки очей 7×7 і `toEqual` повної матриці, як до кроку. `eyeProbe` має `tolerance = 0` за замовчуванням; допуск передається явно лише там, де він потрібен растру прев'ю. `pnpm test:e2e` для зачеплених наборів зелений.
