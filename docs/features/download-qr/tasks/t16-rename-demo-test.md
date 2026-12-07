---
id: T16
title: "Перейменувати тест «does nothing in demo, stale or none» на «does nothing in demo»"
layer: "tests"
deps: []
blocks: []
acs: ["AC-05", "AC-08"]
files_hint: ["src/features/download-qr/DownloadActions.test.tsx"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-07 F3"
status: "done"
step: "COMMIT"
---

# T16 — Перейменувати тест «does nothing in demo, stale or none» на «does nothing in demo»

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F3 рев'ю — [review-2026-12-07.md](../_review/review-2026-12-07.md).

## Why

Назва обіцяє перевірку трьох станів, а тест рендерить лише `demo`.

## Inlined context

Рішення власника: лише перейменування, нових перевірок не додавати. PNG у `stale` і `none` покриває e2e `download-states.spec.ts`.

## Edge cases

| Case | Expected |
|---|---|
| тіло тесту | не змінюється |

## Definition of Done

- [ ] Назва тесту в `DownloadActions.test.tsx` відповідає тому, що він перевіряє (лише `demo`); `pnpm test` зелений
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
