---
id: T28
title: "Адаптер `encodeContent` перетворює виняток `uqr` на `err(TOO_LONG)`"
layer: "domain"
deps: []
blocks: []
acs: ["AC-05"]
files_hint: ["src/core/qr/qr.ts", "src/core/qr/qr.test.ts"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05-2 F19"
status: "done"
step: "COMMIT"
---

# T28 — Адаптер `encodeContent` перетворює виняток `uqr` на `err(TOO_LONG)`

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F19 повторного рев'ю — [review-2026-12-05-2.md](../_review/review-2026-12-05-2.md).

## Why

Межа тримається на двох константах (`MAX_VERSION`, `MAX_CONTENT_BYTES`); якщо вони розійдуться, `encode` кине виняток у reducer під час рендера й зламає сторінку.

## Inlined context

Repo-ADR-0001/фіча ADR-0001: адаптер повертає `Result`, не кидає. CLAUDE.md §Error handling.

## Edge cases

| Case | Expected |
|---|---|
| `uqr.encode` кидає виняток | `{ ok: false, error: { code: "too-long" } }` |

## Definition of Done

- [x] `encode` обгорнуто в `try/catch → err(TOO_LONG)`; unit-тест із замоканим винятком
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
