---
id: "T20"
title: "Десктоп: банер іде за виміряним низом дій (`--actions-height` через `ResizeObserver`), порядок DOM ADR-0002 збережено; `min-block-size` замість `block-size` (рев'ю F7)"
layer: "ui"
deps: ["T8", "T11"]
blocks: ["T24", "T27"]
acs: ["AC-09"]
files_hint: ["src/app/App.tsx", "src/app/App.module.css", "src/features/download-qr/DownloadActions.module.css", "src/shared/styles/tokens.css", "src/shared/styles/tokens.test.ts", "e2e/readability-a11y.spec.ts", "docs/features/readability-warning/sad.md", "docs/features/readability-warning/adr/0002-hang-warning-as-overlay-under-pinned-preview.md", "docs/design-system.md"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T20 — Десктоп: банер іде за виміряним низом дій (`--actions-height` через `ResizeObserver`), порядок DOM ADR-0002 збережено; `min-block-size` замість `block-size` (рев'ю F7)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (F7; рішення власника — Fix now).

## Definition of Done

На `≥ 48rem` `App` спостерігає слот дій `ResizeObserver` і пише `--actions-height` на `document.documentElement` через CSSOM; десктопний банер позиціонується від `var(--actions-height, var(--actions-block-size))`, токен — запасне значення до першого виміру; порядок DOM ADR-0002 не змінено (уточнення власника замість flex-обгортки). `DownloadActions.module.css` — `min-block-size`. e2e: з override-ом text-spacing WCAG 1.4.12 банер не перекриває рядок стану; e2e стабільності (0 px зсуву) зелений. sad.md / ADR-0002 / `docs/design-system.md` узгоджено з новою розкладкою.

## Decision (implement, 2026-12-17)

Власник обрав «міряти висоту дій» замість буквальної flex-обгортки: обгортка змінила б порядок DOM,
зафіксований ADR-0002 (прев'ю → банер → налаштування → дії). `App` спостерігає `.actions`
через `ResizeObserver` і пише `--actions-height` на `document.documentElement` через CSSOM;
десктопний банер рахує `top` / `margin-top` від `var(--actions-height, var(--actions-block-size))`.
