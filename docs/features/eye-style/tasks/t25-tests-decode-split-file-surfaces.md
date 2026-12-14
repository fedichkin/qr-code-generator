---
id: "T25"
title: "Розділити поверхню `files` на `png` і `svg` в `e2e/eye-style-decode.spec.ts`, щоб 2 зелені декодування PNG відомих провалів запускались (рев'ю R3-1)"
layer: "tests"
deps: ["T23"]
blocks: []
acs: ["AC-09"]
files_hint: ["e2e/eye-style-decode.spec.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T25 — Розділити поверхню `files` на `png` і `svg` в `e2e/eye-style-decode.spec.ts`, щоб 2 зелені декодування PNG відомих провалів запускались (рев'ю R3-1)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md`, раунд 3 (рішення власника — Fix now).

## Definition of Done

Набір має поверхні `dpr2` / `dpr3` / `png` / `svg`, по тесту на кожну: 27 × 4 = 108 перевірок. `KNOWN_MISSES` за таблицею T11 пропускає SVG для Square×Circle×Rounded і Square×Circle×Circle, тож PNG цих двох запускаються і зелені. Для Circle×Square×Circle окремий тест показав, що SVG теж не декодується (раніше перевірка зупинялась на PNG), тож пропущено і PNG, і SVG: 14 перевірок замість 13 (рішення власника). Сторожова перевірка рахує 14 пропущених із 108. Декодер не змінено. `pnpm test:e2e` для набору зелений.
