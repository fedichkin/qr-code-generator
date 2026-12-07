---
id: T19
title: "live-qr-preview/screens.md: примітка кроку 3 до пункту про фокус"
layer: "docs"
deps: []
blocks: []
acs: ["AC-08"]
files_hint: ["docs/features/live-qr-preview/screens.md"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-07 R2-2"
status: "done"
step: "COMMIT"
---

# T19 — live-qr-preview/screens.md: примітка кроку 3 до пункту про фокус

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки R2-2 рев'ю (раунд 2) — [review-2026-12-07.md](../_review/review-2026-12-07.md).

## Why

Пункт «Фокус: на сторінці лише одне інтерактивне поле» хибний з кроку 3: у порядку Tab далі є кнопки «Download SVG» / «Download PNG». Це залишок F4.

## Inlined context

Дописати примітку кроку 3 у стилі примітки до AC-08 (рядки 79-82) з посиланням на `download-qr/screens.md` SCR-01. Текст кроку 2 не переписувати.

## Definition of Done

- [ ] Пункт «Фокус» має примітку кроку 3 з посиланням на SCR-01
- [ ] `pnpm format:check` чистий
