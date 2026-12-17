---
id: "T16"
title: "Тест «ladder steps below the final threshold are warned»: кожна пара сходинки через `assessReadability` (рев'ю F1)"
layer: "tests"
deps: ["T2", "T15"]
blocks: []
acs: ["AC-10"]
files_hint: ["src/core/readability/ladder.test.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T16 — Тест «ladder steps below the final threshold are warned»: кожна пара сходинки через `assessReadability` (рев'ю F1)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (F1; рішення власника — Fix now).

## Definition of Done

`ladder.test.ts` має `it.each` по 9 парах сходинки: пара з номінальним контрастом нижче `READABILITY_THRESHOLD` дає `module-contrast`, пара на порозі й вище — без `module-contrast`; «Інверсія» — рівно `[inversion]`; «Пастельна зіниця» — містить `pupil-contrast`. Тест читає поріг із `READABILITY_THRESHOLD`, тож перевіряє й остаточний поріг після сканувань.
