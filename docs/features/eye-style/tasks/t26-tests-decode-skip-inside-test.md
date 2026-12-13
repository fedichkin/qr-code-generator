---
id: "T26"
title: "Створювати всі 108 тестів декодування і пропускати 13 відомих провалів через `test.skip(...)` усередині тесту, щоб звіт показував «13 skipped» (рев'ю R3-2)"
layer: "tests"
deps: ["T25"]
blocks: []
acs: ["AC-09", "AC-10"]
files_hint: ["e2e/eye-style-decode.spec.ts", "docs/features/eye-style/spec.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "todo"
step: "—"
---

# T26 — Створювати всі 108 тестів декодування і пропускати 13 відомих провалів через `test.skip(...)` усередині тесту, щоб звіт показував «13 skipped» (рев'ю R3-2)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md`, раунд 3 (рішення власника — Fix now).

## Definition of Done

`e2e/eye-style-decode.spec.ts` створює тест для кожного поєднання × поверхні; перевірка з `KNOWN_MISSES` викликає `test.skip(true, …)` з причиною F1 / T11 / spec §8, тож звіт Playwright показує 13 пропущених. Закриття F1 — заміна `test.skip` на `test.fail` в одному місці. Сторожова перевірка лишається; коментар `KNOWN_MISSES` і рядок spec §8 (F1) описують цей механізм. `pnpm test:e2e` для набору зелений, 13 skipped.
