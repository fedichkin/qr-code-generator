---
id: "T21"
title: "e2e latency: кроки 2, 5 і 6 з видимим попередженням при 4× CPU (рев'ю F2)"
layer: "tests"
deps: ["T13"]
blocks: []
acs: []
files_hint: ["e2e/readability-latency.spec.ts", "e2e/support/readability.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T21 — e2e latency: кроки 2, 5 і 6 з видимим попередженням при 4× CPU (рев'ю F2)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (F2; рішення власника — Fix now).

## Definition of Done

`e2e/readability-latency.spec.ts`: з кольорами, що дають попередження, набір/вставка 504 байтів (крок 2) і зміна форми крапок та рамки ока (кроки 5–6) — p95 ≤ 100 мс до оновленого прев'ю, жодної довгої задачі > 100 мс; банер видно протягом усього вимірювання.
