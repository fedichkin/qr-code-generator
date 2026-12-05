---
id: T23
title: "Виправити в дизайн-каноні джерело тексту помилки: `CoreError.code` → текст фічі"
layer: "docs"
deps: []
blocks: []
acs: []
files_hint: ["docs/design-system.md"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05 F10"
status: "done"
step: "COMMIT"
---

# T23 — Виправити в дизайн-каноні джерело тексту помилки: `CoreError.code` → текст фічі

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F10 рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

Канон розходиться з реалізацією й sad §Conventions.

## Inlined context

`src/features/content-input/ContentInput.tsx`.

## Definition of Done

- [ ] `docs/design-system.md` пише, що фіча перетворює `CoreError.code` на текст UI (не `CoreError.message`)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
