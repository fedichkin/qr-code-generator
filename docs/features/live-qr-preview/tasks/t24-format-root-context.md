---
id: T24
title: "Відформатувати кореневий `CONTEXT.md` prettier, щоб CI-етап format:check був зеленим"
layer: "docs"
deps: []
blocks: []
acs: []
files_hint: ["CONTEXT.md"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05 поза diff"
status: "done"
step: "COMMIT"
---

# T24 — Відформатувати кореневий `CONTEXT.md` prettier, щоб CI-етап format:check був зеленим

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки поза diff рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

CI-етап `format:check` червоний через `CONTEXT.md` (коміт 52c2095).

## Inlined context

Лише форматування, без змін змісту.

## Definition of Done

- [ ] `pnpm format:check` чистий
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
