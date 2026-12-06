---
id: T25
title: "Звузити рядки test-plan AC-07 і AC-09 до фактичного покриття"
layer: "docs"
deps: []
blocks: []
acs: ["AC-07", "AC-09"]
files_hint: ["docs/features/live-qr-preview/test-plan.md"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05-2 F13, F16"
status: "done"
step: "COMMIT"
---

# T25 — Звузити рядки test-plan AC-07 і AC-09 до фактичного покриття

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F13, F16 повторного рев'ю — [review-2026-12-05-2.md](../_review/review-2026-12-05-2.md).

## Why

Рядок AC-07 обіцяє вставку 1 МБ і декодування кадрів, а семплер цього не робить; unit-рядок AC-09 обіцяє декодування матриці, якого в `src/` немає.

## Inlined context

Декодування потребує справжнього canvas — за CLAUDE.md це Playwright. Код не змінювати.

## Edge cases

| Case | Expected |
|---|---|
| AC-07 e2e-рядок | швидке введення + вставка понад межу; кадр `current` порівнюється з усталеним SVG для значення поля |
| AC-09 unit-рядок | рівень — e2e `decode.spec.ts` |

## Definition of Done

- [x] Рядки AC-07 (e2e) і AC-09 (unit) у `test-plan.md` описують фактичне покриття
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
