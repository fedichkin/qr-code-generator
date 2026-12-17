---
id: "T29"
title: "Телефон: дії завантаження прокручуються з-під банера, фокус клавіатури в діях згортає банер (рев'ю R4-3)"
layer: "ui"
deps: ["T28"]
blocks: []
acs: ["AC-09", "AC-11"]
files_hint: ["src/app/App.module.css", "src/app/App.tsx", "e2e/readability-a11y.spec.ts", "docs/features/readability-warning/spec.md", "docs/features/readability-warning/adr/0002-hang-warning-as-overlay-under-pinned-preview.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "todo"
step: ""
---

# T29 — Телефон: дії завантаження прокручуються з-під банера, фокус клавіатури в діях згортає банер (рев'ю R4-3)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 4, R4-3; рішення власника — Fix now).

## Definition of Done

На `< 48rem` сторінка має запас прокрутки знизу на висоту банера (`--warning-height`), тож дії завантаження можна прокрутити з-під нього; фокус клавіатури в діях згортає банер так само, як у налаштуваннях. e2e на 360×640 з 4 причинами: прокрутка до кінця → `elementFromPoint` у центрі «Download SVG» і «Download PNG» влучає в кнопку (червоніє на старому коді: 491.95–541.95 px під `LI` банера); Tab на «Download SVG» → кнопка не перекрита, банер згорнутий. e2e 0 px зсуву (AC-09) і CLS лишаються зеленими. AC-09 у spec §5 і рядок тест-плану доповнено діями завантаження; ADR-0002 «Деталі» — запасом прокрутки.
