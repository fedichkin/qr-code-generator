---
id: "T23"
title: "Changelog: прибрати рядок «Пристрої й версії ОС», додати таблиці ручних перевірок (браузери, зчитувачі, телефони) (рев'ю F5)"
layer: "docs"
deps: ["T15"]
blocks: []
acs: ["AC-09", "AC-10", "AC-11"]
files_hint: ["docs/features/readability-warning/changelog.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T23 — Changelog: прибрати рядок «Пристрої й версії ОС», додати таблиці ручних перевірок (браузери, зчитувачі, телефони) (рев'ю F5)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (F5; рішення власника — Fix now).

## Definition of Done

`changelog.md`: рядка «Пристрої й версії ОС» немає; є порожні таблиці «Браузери (5)», «Зчитувачі екрана (VoiceOver, TalkBack)», «Телефони (iOS, Android), AC-11»; таблиця 18 результатів і відсутність рядка `Threshold` без змін (`threshold.test.ts` зелений).
