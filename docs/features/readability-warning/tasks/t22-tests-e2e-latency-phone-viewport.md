---
id: "T22"
title: "e2e latency: цикл Swap / зразок / Reset на 360×640 (`isMobile`) (рев'ю F3)"
layer: "tests"
deps: ["T13", "T19"]
blocks: ["T26"]
acs: ["AC-01", "AC-11"]
files_hint: ["e2e/readability-latency.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T22 — e2e latency: цикл Swap / зразок / Reset на 360×640 (`isMobile`) (рев'ю F3)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (F3; рішення власника — Fix now).

## Definition of Done

`e2e/readability-latency.spec.ts`: той самий цикл Swap / зразок / Reset (без hex) на в'юпорті 360×640 з `isMobile` і 4× CPU — p95 ≤ 100 мс до видимого попередження, одне оновлення банера на зміну.
