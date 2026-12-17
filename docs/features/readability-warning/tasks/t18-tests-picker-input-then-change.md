---
id: "T18"
title: "`firePicker(…, 'change')` шле `input`, потім `change`; строгий компонентний тест завершеного вибору (рев'ю F8)"
layer: "tests"
deps: ["T4", "T9"]
blocks: []
acs: ["AC-09"]
files_hint: ["e2e/support/readability.ts", "src/features/colors/ColorSettings.test.tsx", "src/features/colors/ColorSettings.tsx"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T18 — `firePicker(…, 'change')` шле `input`, потім `change`; строгий компонентний тест завершеного вибору (рев'ю F8)

## Origin

Follow-up задача з рев'ю `docs/features/readability-warning/_review/review-2026-12-17.md` (F8; рішення власника — Fix now).

## Definition of Done

`e2e/support/readability.ts`: для `'change'` спершу `input`, потім `change` з тим самим значенням. `ColorSettings.test.tsx` («finishing the picker on a new color…»): `fireEvent.input` → `fireEvent.change`, точна перевірка `calls` — рівно один interim і рівно одна завершена зміна з тим самим кольором. Зачеплені e2e зелені.
