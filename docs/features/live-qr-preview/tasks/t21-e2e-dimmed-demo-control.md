---
id: T21
title: "Позитивний контроль: недимований демо-код декодується, приглушений — ні"
layer: "tests"
deps: ["T17"]
blocks: []
acs: ["AC-03"]
files_hint: ["e2e/decode.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05 F8"
status: "done"
step: "COMMIT"
---

# T21 — Позитивний контроль: недимований демо-код декодується, приглушений — ні

## Place in the sequence

- **Blocked by:** T17 · **Origin:** follow-up зі знахідки F8 рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

`null` вийде й тоді, коли знімок порожній або SVG відсутній.

## Inlined context

Позитивний контроль — знімок того самого SVG без смуги й приглушення (прибрати їх у DOM тесту).

## Edge cases

| Case | Expected |
|---|---|
| Порожній знімок | позитивний контроль падає |

## Definition of Done

- [ ] Тест AC-03 спершу доводить, що SVG присутній і без `.band`/непрозорості демо-код декодується, лише потім — що приглушений не декодується
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
