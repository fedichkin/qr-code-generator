---
id: T15
title: "`downloadPng`: try/catch/finally, щоб неочікуваний виняток не блокував дії"
layer: "ui"
deps: []
blocks: []
acs: ["AC-03"]
files_hint: ["src/features/download-qr/DownloadActions.tsx", "src/features/download-qr/DownloadActions.test.tsx"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-07 F2"
status: "done"
step: "COMMIT"
---

# T15 — `downloadPng`: try/catch/finally, щоб неочікуваний виняток не блокував дії

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F2 рев'ю — [review-2026-12-07.md](../_review/review-2026-12-07.md).

## Why

`setPreparing(false)` виконується лише на щасливому шляху. Throw у `rasterizePng` чи `saveBlob` назавжди лишає обидві кнопки `aria-disabled`, а AC-03 вимагає, щоб після невдачі дії знову ставали доступними.

## Inlined context

Будь-який виняток → `finish('png-failed')`. `setPreparing(false)` у `finally` лише коли `token === generation.current`, щоб застарілий клік не скинув свіжий. Спершу RED-тест.

## Edge cases

| Case | Expected |
|---|---|
| `rasterizePng` відхиляє проміс | `png-failed`, дії доступні |
| `saveBlob` кидає виняток | `png-failed`, дії доступні |
| виняток після нового кліку (токен застарів) | нічого не змінюється |

## Definition of Done

- [ ] Компонентний тест: `rasterizePng` кидає виняток (синхронно або rejection) і `saveBlob` кидає виняток → рядок `png-failed`, обидві дії знову доступні, необробленого rejection немає; `setPreparing(false)` у `finally` з перевіркою токена
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
