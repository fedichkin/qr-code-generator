---
id: "T29"
title: "Телефон: банер згортається до заголовка, поки дії завантаження на екрані чи у фокусі клавіатури (рев'ю R4-3)"
layer: "ui"
deps: ["T28"]
blocks: []
acs: ["AC-09", "AC-11"]
files_hint: ["src/features/readability-warning/collapse.ts", "src/features/readability-warning/ReadabilityWarning.module.css", "src/features/readability-warning/ReadabilityWarning.test.tsx", "src/features/readability-warning/index.ts", "src/app/App.tsx", "e2e/readability-a11y.spec.ts", "docs/features/readability-warning/spec.md", "docs/features/readability-warning/adr/0002-hang-warning-as-overlay-under-pinned-preview.md"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T29 — Телефон: банер згортається до заголовка, поки дії завантаження на екрані чи у фокусі клавіатури (рев'ю R4-3)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 4, R4-3; рішення власника — Fix now).

## Definition of Done

Рішення власника (2026-12-17, під час implement): запас прокрутки не допомагає — з інтервалами WCAG 1.4.12 на 360×640 банер (240→655 px) виходить за низ екрана й накриває все нижче прев'ю за будь-якої прокрутки. Тому на `< 48rem` банер згортається до заголовка (причини лишаються в дереві доступності), поки дії завантаження на екрані: хук фічі `useCollapseWarningWhileVisible` спостерігає блок дій `IntersectionObserver` і ставить `data-warning-collapsed` на `html` (атрибут, не style — CSP); після прибирання атрибута немає. Фокус клавіатури в діях згортає банер так само, як у налаштуваннях (`COLLAPSES_WARNING` на діях). Юніт-тест хука (видно → атрибут є, не видно → немає, unmount → немає, observer відключено). e2e на 360×640 і 390×844, без і з інтервалами WCAG 1.4.12, з 4 причинами: прокрутка до кінця → `elementFromPoint` у центрі «Download SVG» і «Download PNG» влучає в кнопку, заголовок банера видно, 4 причини в дереві доступності (червоніє на старому коді: на 360×640 кнопки під `LI` банера); Tab на «Download SVG» → кнопка не перекрита. e2e 0 px зсуву (AC-09) і CLS лишаються зеленими. AC-09 у spec §5 і рядок тест-плану доповнено діями завантаження; ADR-0002 «Деталі» — згортанням біля дій.
