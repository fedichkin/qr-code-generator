---
id: T29
title: "Спільні `MAX_CONTENT_BYTES`, `TOO_LONG`, `appendAsPaste` в `e2e/support/content.ts`"
layer: "tests"
deps: []
blocks: []
acs: []
files_hint: ["e2e/support/content.ts", "e2e/frames.spec.ts", "e2e/a11y-layout.spec.ts", "e2e/live-preview.spec.ts", "e2e/decode.spec.ts", "e2e/latency.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05-2 F20"
status: "done"
step: "COMMIT"
---

# T29 — Спільні `MAX_CONTENT_BYTES`, `TOO_LONG`, `appendAsPaste` в `e2e/support/content.ts`

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F20 повторного рев'ю — [review-2026-12-05-2.md](../_review/review-2026-12-05-2.md).

## Why

Межа 504/505 і хелпер вставки продубльовані в п'яти e2e-файлах; наступна зміна може оновити не всі копії.

## Inlined context

Число лишається жорстко заданим у `e2e/support/content.ts` — незалежний еталон, не імпорт із `src`.

## Edge cases

| Case | Expected |
|---|---|
| Зміна межі | правка в одному місці — `e2e/support/content.ts` |

## Definition of Done

- [x] `e2e/support/content.ts` експортує `MAX_CONTENT_BYTES = 504`, `TOO_LONG` і `appendAsPaste(page, text)`; спеки використовують їх, локальних копій немає
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
