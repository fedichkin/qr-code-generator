---
id: "T19"
title: "Компонентний тест стану `empty · blank-hex` поля зіниці (follow і власний колір) і посилання на 4 стани SCR-01 у T5 / T6 (рев'ю F4)"
layer: "tests"
deps: ["T6"]
blocks: []
acs: ["AC-05", "AC-14"]
files_hint: ["src/features/colors/ColorSettings.test.tsx", "docs/features/eye-style/tasks/t05-ui-color-field-follow-option.md", "docs/features/eye-style/tasks/t06-ui-color-settings-pupil-field.md"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T19 — Компонентний тест стану `empty · blank-hex` поля зіниці (follow і власний колір) і посилання на 4 стани SCR-01 у T5 / T6 (рев'ю F4)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md` (рішення власника — Fix now).

## Definition of Done

`ColorSettings.test.tsx`: у режимі «Same as module color» і з власним кольором зіниці порожнє поле hex + Enter повертає показаний колір, `onStyleChange` не викликається, а показане пояснення `pupil-background` лишається. Стани `default`, `empty · demo`, `editing · pupil-picker-drag`, `empty · blank-hex` названо в посиланнях SCR задач T5 / T6.
