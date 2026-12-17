---
id: "T24"
title: "e2e F7: перед порівнянням перевірити, що override text-spacing справді збільшив блок дій (рев'ю R2-1)"
layer: "tests"
deps: ["T20"]
blocks: ["T25"]
acs: ["AC-09"]
files_hint: ["e2e/readability-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T24 — e2e F7: перед порівнянням перевірити, що override text-spacing справді збільшив блок дій (рев'ю R2-1)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 2, R2-1; рішення власника — Fix now).

## Definition of Done

`e2e/readability-a11y.spec.ts`, тест «banner hangs below the real bottom of the download actions»: перед порівнянням `bannerTop` — передумова, що висота кореня дій більша за числове значення `--actions-block-size` (зчитане тимчасовим елементом з `block-size: var(--actions-block-size)`). Тест червоніє, якщо повернути `block-size` і банер від токена; зелений на поточному коді.
