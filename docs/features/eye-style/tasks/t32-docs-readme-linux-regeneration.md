---
id: "T32"
title: "README еталонів: процедура генерації `linux/` у CI тимчасовою гілкою з повним текстом workflow (рев'ю R6-4)"
layer: "docs"
deps: ["T31"]
blocks: []
acs: ["AC-01"]
files_hint: ["e2e/fixtures/square-reference/README.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T32 — README еталонів: процедура генерації `linux/` у CI тимчасовою гілкою з повним текстом workflow (рев'ю R6-4)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-14.md`, раунд 6 (рішення власника — Fix now).

## Definition of Done

У `e2e/fixtures/square-reference/README.md` є розділ про генерацію `linux/` у CI. Кроки: тимчасова гілка від коміту до кроку; скопіювати в неї поточні `e2e/square-reference.spec.ts` і `e2e/support/`; додати workflow, що запускає тест із `SQUARE_REFERENCE_UPDATE=1`, потім повторно без нього (перевірка детермінованості) і вивантажує PNG як artifact; завантажити artifact у `linux/`; видалити гілку. Повний текст workflow з `11cfafa` наведено в README. `pnpm format:check` чистий.
