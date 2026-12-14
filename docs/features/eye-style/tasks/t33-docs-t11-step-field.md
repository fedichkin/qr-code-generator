---
id: "T33"
title: "Оновити поле `step` у T11 відповідно до tracker: «COMMIT — phone scans 36/36 (AC-09); the 14 jsQR misses are `test.fail`» (рев'ю R6-5)"
layer: "docs"
deps: ["T11"]
blocks: []
acs: ["AC-09"]
files_hint: ["docs/features/eye-style/tasks/t11-tests-e2e-decode-eye-combinations.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T33 — Оновити поле `step` у T11 відповідно до tracker: «COMMIT — phone scans 36/36 (AC-09); the 14 jsQR misses are `test.fail`» (рев'ю R6-5)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-14.md`, раунд 6 (рішення власника — Fix now).

## Definition of Done

У frontmatter `docs/features/eye-style/tasks/t11-tests-e2e-decode-eye-combinations.md` поле `step` дорівнює Step у рядку T11 файлу `tasks/tracker.md`. `pnpm format:check` чистий.
