---
id: "T21"
title: "Типізувати код помилки `applyColor` як `'same-colors' | 'pupil-background'` і прибрати runtime-fallback у `ColorSettings` (рев'ю F6)"
layer: "domain"
deps: ["T3", "T6"]
blocks: []
acs: ["AC-04"]
files_hint: ["src/core/colors/pair.ts", "src/core/colors/index.ts", "src/core/colors/pair.test.ts", "src/features/colors/ColorSettings.tsx", "src/features/colors/messages.ts"]
owner: "Fedichkin Denis"
estimate: "XS"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T21 — Типізувати код помилки `applyColor` як `'same-colors' | 'pupil-background'` і прибрати runtime-fallback у `ColorSettings` (рев'ю F6)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md` (рішення власника — Fix now).

## Definition of Done

`applyColor` повертає `Result<StyleSettings, ColorPairError>`, де `code` — `typeof SAME_COLORS | typeof PUPIL_BACKGROUND` (перевіряє `expectTypeOf` у `pair.test.ts`). `ColorSettings.tsx` присвоює код напряму, без `isColorMessage(...) ? … : SAME_COLORS`; новий код ядра став би помилкою `pnpm typecheck`. Поведінка не змінюється, наявні тести зелені.
