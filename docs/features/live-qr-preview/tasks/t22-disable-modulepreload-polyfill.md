---
id: T22
title: "Вимкнути поліфіл modulepreload Vite, що суперечить CSP `connect-src 'none'`"
layer: "infra"
deps: []
blocks: []
acs: []
files_hint: ["vite.config.ts", "e2e/csp.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05 F9"
status: "done"
step: "COMMIT"
---

# T22 — Вимкнути поліфіл modulepreload Vite, що суперечить CSP `connect-src 'none'`

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F9 рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

Поліфіл робить `fetch()` у браузерах без нативного modulepreload; після першого динамічного імпорту це порушення CSP.

## Inlined context

ADR-0008, sad R8.

## Edge cases

| Case | Expected |
|---|---|
| Зібраний `dist/assets/*.js` | не містить поліфіла modulepreload |

## Definition of Done

- [ ] `build.modulePreload: { polyfill: false }`; e2e/збірка доводить, що в `dist` немає коду поліфіла
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
