---
id: T18
title: "e2e: вставка 1 МБ після актуального коду дає «Outdated QR code» за ≤ 1 с без обрізання тексту"
layer: "tests"
deps: ["T15"]
blocks: []
acs: ["AC-05", "AC-05b"]
files_hint: ["e2e/latency.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05 F4"
status: "done"
step: "COMMIT"
---

# T18 — e2e: вставка 1 МБ після актуального коду дає «Outdated QR code» за ≤ 1 с без обрізання тексту

## Place in the sequence

- **Blocked by:** T15 · **Origin:** follow-up зі знахідки F4 рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

Вставку 1 МБ перевірено лише з порожнього поля; гілку `current → stale` з величезним значенням — ні.

## Inlined context

Як наявний випадок вставки 1 МБ, але з попереднім актуальним кодом.

## Edge cases

| Case | Expected |
|---|---|
| Поле з коротким посиланням, потім вставка 1 МБ | stale ≤ 1 с; `inputValue().length` = 1 МБ |

## Definition of Done

- [ ] Новий випадок у `e2e/latency.spec.ts`: коротке посилання → вставка 1 МБ; за ≤ 1 с прев'ю «Outdated QR code», пояснення видиме, значення поля — повний 1 МБ
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
