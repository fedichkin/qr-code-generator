---
id: "T31"
title: "Документи: стан згорнутого банера, запас прокрутки дій, `--warning-collapsed-height` (рев'ю R4-4, R4-5)"
layer: "docs"
deps: ["T28", "T29"]
blocks: []
acs: []
files_hint: ["docs/features/readability-warning/screens.md", "docs/features/readability-warning/sad.md", "docs/design-system.md", "docs/features/readability-warning/adr/0002-hang-warning-as-overlay-under-pinned-preview.md", "docs/features/readability-warning/_fixes/2026-12-17-phone-focus-under-banner.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T31 — Документи: стан згорнутого банера, запас прокрутки дій, `--warning-collapsed-height` (рев'ю R4-4, R4-5)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 4, R4-4, R4-5; рішення власника — Fix now).

## Definition of Done

`screens.md` SCR-01: стан `focus · keyboard (phone, collapsed)` — згортання від `:focus-visible` у налаштуваннях і діях, дотик не згортає, запас прокрутки для дій; формула `scroll-padding-top` з `--warning-collapsed-height`. `sad.md` §8 «Розкладка й телефон» і пом'якшення R3 описують те саме. `docs/design-system.md`: `--warning-collapsed-height` поруч із `--warning-height` / `--actions-height` (не токен, пише фіча через CSSOM), стан згортання в рядках App shell і ReadabilityWarning, усі посилання на рядки звірено з поточними файлами. ADR-0002 і follow-ups запису фіксу не суперечать коду.
