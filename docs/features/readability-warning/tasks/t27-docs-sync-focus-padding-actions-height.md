---
id: "T27"
title: "Документи після F6/F7: коментар токена, ADR-0002, screens, design-system і T20 у tasks.json (рев'ю R2-4)"
layer: "docs"
deps: ["T19", "T20"]
blocks: []
acs: []
files_hint: ["src/shared/styles/tokens.css", "docs/features/readability-warning/adr/0002-hang-warning-as-overlay-under-pinned-preview.md", "docs/features/readability-warning/screens.md", "docs/design-system.md", "docs/features/readability-warning/tasks.json", "docs/features/readability-warning/tasks/t20-ui-desktop-actions-warning-column.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T27 — Документи після F6/F7: коментар токена, ADR-0002, screens, design-system і T20 у tasks.json (рев'ю R2-4)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 2, R2-4; рішення власника — Fix now).

## Definition of Done

`tokens.css`: коментар `--actions-block-size` — мінімальна висота й запасне значення до першого виміру `--actions-height`. ADR-0002, стан `focus · hex-field (phone)` у screens.md і рядок App shell у design-system.md: поки текстове поле у фокусі, `scroll-padding-top` — лише `--space-2`. Посилання на рядки `App.module.css` у design-system.md актуальні. Назва й DoD T20 у `tasks.json` і t20-*.md описують рішення з `--actions-height`.
