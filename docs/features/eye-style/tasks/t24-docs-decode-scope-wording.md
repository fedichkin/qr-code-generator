---
id: "T24"
title: "Виправити застарілі тексти про обсяг декодування: заголовок `e2e/eye-style-decode.spec.ts` і блок T11 (рев'ю R2-3)"
layer: "docs"
deps: ["T23"]
blocks: []
acs: ["AC-09"]
files_hint: ["e2e/eye-style-decode.spec.ts", "docs/features/eye-style/tasks/t11-tests-e2e-decode-eye-combinations.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "XS"
status: "done"
step: "COMMIT"
---

# T24 — Виправити застарілі тексти про обсяг декодування: заголовок `e2e/eye-style-decode.spec.ts` і блок T11 (рев'ю R2-3)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md`, раунд 2 (рішення власника — Fix now).

## Definition of Done

Заголовний коментар `e2e/eye-style-decode.spec.ts` каже, що набір перевіряє кожне поєднання, крім `KNOWN_MISSES`. Блок T11 каже, що набір закомічено в T18 (d1dee33) без проблемних перевірок. Поведінка тестів не змінюється.
