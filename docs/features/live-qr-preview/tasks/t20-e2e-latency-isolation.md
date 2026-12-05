---
id: T20
title: "Ізолювати тести затримки в окремий проєкт Playwright (`workers: 1`) і вимагати реальних записів Event Timing"
layer: "tests"
deps: ["T15", "T18"]
blocks: []
acs: []
files_hint: ["playwright.config.ts", "e2e/latency.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
origin: "review-2026-12-05 F6, F7"
status: "done"
step: "COMMIT"
---

# T20 — Ізолювати тести затримки в окремий проєкт Playwright (`workers: 1`) і вимагати реальних записів Event Timing

## Place in the sequence

- **Blocked by:** T15, T18 · **Origin:** follow-up зі знахідки F6, F7 рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

p95 на межі 80–88 мс при бюджеті 100 мс; паралельні воркери на CI з'їдають запас. Натискання без записів Event Timing отримують 16 мс — p95 може пройти без вимірів.

## Inlined context

Окремий проєкт `latency` (testMatch `latency.spec.ts`), основний проєкт його ігнорує; `workers: 1` для нього через `dependencies`/serial-режим. Прогін на CI-раннері перед ship — частина `ship`.

## Edge cases

| Case | Expected |
|---|---|
| Observer не повідомив жодного запису | тест падає, а не пропускає з 16 мс |

## Definition of Done

- [ ] Тести затримки йдуть окремим проєктом без паралельних воркерів; p95 рахується лише після того, як observer віддав записи, і тест перевіряє, що записи покривають більшість натискань; поріг 100 мс не послаблено; переміряно після T15
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
