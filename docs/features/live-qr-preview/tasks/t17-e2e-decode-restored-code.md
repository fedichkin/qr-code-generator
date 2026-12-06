---
id: T17
title: "e2e AC-06/AC-06b: декодувати відновлений код і порівняти з вмістом поля"
layer: "tests"
deps: ["T15"]
blocks: []
acs: ["AC-06", "AC-06b"]
files_hint: ["e2e/support/decode.ts", "e2e/decode.spec.ts", "e2e/live-preview.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05 F3"
status: "done"
step: "COMMIT"
---

# T17 — e2e AC-06/AC-06b: декодувати відновлений код і порівняти з вмістом поля

## Place in the sequence

- **Blocked by:** T15 · **Origin:** follow-up зі знахідки F3 рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

Тести перевіряють лише `not.toBe(old)` і мітку — майже тавтологія.

## Inlined context

Спільний helper `decodePreview(page, name)` переїжджає з `e2e/decode.spec.ts` у `e2e/support/decode.ts`; обидва spec його імпортують.

## Edge cases

| Case | Expected |
|---|---|
| Відновлення після скорочення задовгого вмісту | декодований текст === значення поля |

## Definition of Done

- [ ] `decodePreview` винесено в `e2e/support/decode.ts`; тести AC-06/AC-06b перевіряють, що декодований текст відновленого коду дорівнює `field.inputValue()`
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
