---
id: T18
title: "Записати й закріпити тестом правило: новіший результат замінює ще не озвучений"
layer: "ui"
deps: []
blocks: []
acs: ["AC-08", "AC-09"]
files_hint: ["src/features/download-qr/DownloadActions.test.tsx", "docs/features/download-qr/screens.md"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-07 R2-1"
status: "done"
step: "COMMIT"
---

# T18 — Записати й закріпити тестом правило: новіший результат замінює ще не озвучений

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки R2-1 рев'ю (раунд 2) — [review-2026-12-07.md](../_review/review-2026-12-07.md).

## Why

`announce()` очищує live-регіон і перезапускає таймер на 50 мс. Тому результат, що прийшов раніше ніж за 50 мс після попереднього, замінює ще не озвучений текст. Ця поведінка свідома, але ніде не записана й не закріплена тестом (e2e лише обходить її).

## Inlined context

Поведінку не змінювати (рішення власника). Записати правило в `screens.md` §Поведінка й доступність і закріпити компонентним тестом із `vi.useFakeTimers()`. Тест фіксує наявну поведінку, тож перший прогін зелений. Його силу треба довести мутацією: без `clearTimeout` в `announce()` тест має впасти.

## Edge cases

| Case | Expected |
|---|---|
| два результати за < 50 мс | два файли, одне озвучення (новішого тексту) |
| два результати за ≥ 50 мс | два озвучення (вже покрито тестом «announces again on every click») |

## Definition of Done

- [ ] `screens.md` §Поведінка й доступність містить правило заміни ще не озвученого тексту
- [ ] Компонентний тест із `vi.useFakeTimers()` закріплює правило; мутація без `clearTimeout` його валить
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` чисті
