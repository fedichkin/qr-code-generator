---
id: "T28"
title: "Згорнуту висоту банера вимірює фіча, правила згортання — у `ReadabilityWarning` (рев'ю R4-6)"
layer: "ui"
deps: ["T19"]
blocks: []
acs: ["AC-09"]
files_hint: ["src/features/readability-warning/ReadabilityWarning.tsx", "src/features/readability-warning/ReadabilityWarning.module.css", "src/features/readability-warning/ReadabilityWarning.test.tsx", "src/features/readability-warning/index.ts", "src/app/App.tsx", "src/app/App.module.css"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T28 — Згорнуту висоту банера вимірює фіча, правила згортання — у `ReadabilityWarning` (рев'ю R4-6)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 4, R4-6; рішення власника — Fix now).

## Definition of Done

`ReadabilityWarning` пише `--warning-collapsed-height` на `html` через CSSOM: виміряна висота заголовка плюс padding і border банера з `getComputedStyle`; без банера й після прибирання — `0px`; `--warning-title-height` більше немає. Правила згортання (`margin` заголовка, visually-hidden списку причин) — у `ReadabilityWarning.module.css`, на `< 48rem`, коли фокус клавіатури (`:focus-visible`) в області з атрибутом, який фіча експортує з `index.ts`; `App` ставить цей атрибут на налаштування. `App.module.css` не має `2px`, `--space-3` банера, `:global(h2)` / `:global(ul)` фічі; `scroll-padding-top` посилається на `--warning-collapsed-height`. Юніт-тест у `ReadabilityWarning.test.tsx`: заголовок 24 px + padding і border банера → очікуване значення, 0 px без банера. e2e AC-09 на 360×640 і 390×844 (з інтервалами WCAG 1.4.12) лишається зеленим.
