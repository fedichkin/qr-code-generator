---
id: "T26"
title: "e2e latency: кожен крок циклу чекає точну пару «фон + модулі», щоб «одне оновлення» перевірялось для всіх 20 застосувань (рев'ю R2-3)"
layer: "tests"
deps: ["T13", "T22"]
blocks: []
acs: ["AC-01", "AC-11"]
files_hint: ["e2e/readability-latency.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T26 — e2e latency: кожен крок циклу чекає точну пару «фон + модулі», щоб «одне оновлення» перевірялось для всіх 20 застосувань (рев'ю R2-3)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 2, R2-3; рішення власника — Fix now).

## Definition of Done

`e2e/readability-latency.spec.ts`: `Step` задає пару `bg` + `module`; `previewDone` порівнює заливки прев'ю з цією парою (а не `includes` одного кольору) — для `CYCLE` і `PHONE_CYCLE`. Перед кожним застосуванням пара ще не показана (перевірка в тесті). Коментар про «одне оновлення» відповідає перевірці. p95 ≤ 100 мс і `split === []` на обох в'юпортах.
