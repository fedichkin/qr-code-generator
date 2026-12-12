---
id: "T14"
title: "Закріпити тестом скидання рядка стану завантаження при зміні форми (рев'ю F2)"
layer: "tests"
deps: ["T6"]
blocks: []
acs: []
files_hint: ["src/app/App.test.tsx"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T14 — Закріпити тестом скидання рядка стану завантаження при зміні форми (рев'ю F2)

## Origin

Follow-up задача з рев'ю `docs/features/dot-shape/_review/review-2026-12-12.md` (рішення власника — Fix now).

## Definition of Done

`App.test.tsx`: після «Download SVG» підтвердження видно; вибір «Circle» очищає рядок стану; повторний вибір «Circle» після нового завантаження його не скидає. Тест падає, якщо скидання прибрати (перевірено мутацією).
