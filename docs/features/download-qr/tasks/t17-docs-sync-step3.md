---
id: T17
title: "Узгодити документи: live-qr-preview screens/test-plan і OQ3 у spec"
layer: "docs"
deps: []
blocks: []
acs: ["AC-04", "AC-08"]
files_hint: ["docs/features/live-qr-preview/screens.md", "docs/features/live-qr-preview/test-plan.md", "docs/features/download-qr/spec.md"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-07 F4"
status: "done"
step: "COMMIT"
---

# T17 — Узгодити документи: live-qr-preview screens/test-plan і OQ3 у spec

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F4 рев'ю — [review-2026-12-07.md](../_review/review-2026-12-07.md).

## Why

Документи кроку 2 досі кажуть, що дій завантаження на сторінці немає, test-plan вказує на хибний файл, а OQ3 відкрите, хоча його закрили screens.md і ef26dd4 (sad §11 R4, R5).

## Inlined context

Рядки кроку 2 не видаляти, бо це історія. Лише додати примітку «з кроку 3 (download-qr)…». Код не змінювати.

## Edge cases

| Case | Expected |
|---|---|
| історичні рядки live-qr-preview | лишаються, додається примітка |

## Definition of Done

- [ ] `live-qr-preview/screens.md:77` має примітку кроку 3; `live-qr-preview/test-plan.md:61` посилається на `src/features/qr-preview/QrPreview.test.tsx`; spec §8 OQ3 — `[x]` з **Resolved** і посиланнями на screens.md і design-system.md; речення в spec §1 оновлене; `pnpm format:check` зелений
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
