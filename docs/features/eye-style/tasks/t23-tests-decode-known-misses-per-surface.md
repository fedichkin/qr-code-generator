---
id: "T23"
title: "Вести `KNOWN_MISSES` за парою «поєднання × поверхня», щоб 5 зелених перевірок 6 поєднань запускались, і уточнити план `test.fail()` у spec §8 (рев'ю R2-2)"
layer: "tests"
deps: ["T18"]
blocks: []
acs: ["AC-09", "AC-10"]
files_hint: ["e2e/eye-style-decode.spec.ts", "docs/features/eye-style/spec.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T23 — Вести `KNOWN_MISSES` за парою «поєднання × поверхня», щоб 5 зелених перевірок 6 поєднань запускались, і уточнити план `test.fail()` у spec §8 (рев'ю R2-2)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md`, раунд 2 (рішення власника — Fix now).

## Definition of Done

`e2e/eye-style-decode.spec.ts` пропускає лише 13 перевірок із таблиці T11 (поєднання × `dpr2` / `dpr3` / `files`), решта 5 перевірок цих 6 поєднань запускаються і зелені. Тест-охоронець перевіряє 6 поєднань і 13 пропущених перевірок з 81. Коментар `KNOWN_MISSES` і рядок spec §8 (F1) кажуть, що `test.fail()` ставлять лише на ці 13 перевірок. Декодер не змінено. `pnpm test:e2e` для набору зелений.
