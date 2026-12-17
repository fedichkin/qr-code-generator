---
id: "T30"
title: "e2e AC-09: згортання до заголовка, дотик не згортає, Tab справді дійшов до зразка (рев'ю R4-1, R4-2)"
layer: "tests"
deps: ["T28", "T29"]
blocks: []
acs: ["AC-09", "AC-11"]
files_hint: ["e2e/readability-a11y.spec.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T30 — e2e AC-09: згортання до заголовка, дотик не згортає, Tab справді дійшов до зразка (рев'ю R4-1, R4-2)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (раунд 4, R4-1, R4-2; рішення власника — Fix now).

## Definition of Done

`expectFocusedSwatchClear`: після циклу Tab `document.activeElement` — радіо групи «Background color»; список причин у банері візуально згорнутий (≈ 1×1 px), заголовок видно, 4 причини в дереві доступності. Тест AC-11 після `burgundy.tap()`: зразок `toBeFocused()`, остання причина має висоту > 1 px і лежить у межах банера. Кожна нова перевірка червоніє на навмисній мутації (`:focus` замість `:focus-visible`; без згортання на 390×844).
