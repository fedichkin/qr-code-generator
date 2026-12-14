---
id: "T28"
title: "Будувати цикли тестів декодування з тих самих мап поверхонь, що й `SURFACES`, щоб сторожова перевірка рахувала створені тести (рев'ю R4-2)"
layer: "tests"
deps: ["T26"]
blocks: []
acs: ["AC-09", "AC-10"]
files_hint: ["e2e/eye-style-decode.spec.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T28 — Будувати цикли тестів декодування з тих самих мап поверхонь, що й `SURFACES`, щоб сторожова перевірка рахувала створені тести (рев'ю R4-2)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md`, раунд 4 (рішення власника — Fix now).

## Definition of Done

`e2e/eye-style-decode.spec.ts`: цикли прев'ю й файлів ітерують мапи `PREVIEW_SURFACES` (`dpr2` → 2, `dpr3` → 3) і `FILE_SURFACES` (`png` → `PNG`, `svg` → `SVG`), а `SURFACES` виводиться з їхніх ключів; тернарних переходів у `Surface` немає. Сторожова перевірка лишається: 108 і 14. `playwright test --list` дає 110 тестів із тими самими назвами; `pnpm test:e2e` — 14 skipped, решта зелені. Декодер не змінено.
