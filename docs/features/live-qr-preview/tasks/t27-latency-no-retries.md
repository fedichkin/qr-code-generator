---
id: T27
title: "`retries: 0` у проєкті Playwright `latency`"
layer: "tests"
deps: []
blocks: []
acs: []
files_hint: ["playwright.config.ts"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05-2 F18"
status: "done"
step: "COMMIT"
---

# T27 — `retries: 0` у проєкті Playwright `latency`

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F18 повторного рев'ю — [review-2026-12-05-2.md](../_review/review-2026-12-05-2.md).

## Why

На CI проєкт `latency` успадковує `retries: 2`, тож перевищення бюджету, що пройде з повтору, лишить CI зеленим.

## Inlined context

spec §6 NFR затримки; перше рев'ю F6.

## Edge cases

| Case | Expected |
|---|---|
| CI, p95 > 100 мс у першій спробі | тест червоний, без повтору |

## Definition of Done

- [x] Проєкт `latency` має `retries: 0` незалежно від `CI`
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
