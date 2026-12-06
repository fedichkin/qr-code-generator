---
id: T26
title: "Поведінкова перевірка відсутності поліфіла modulepreload замість regex по бандлу"
layer: "tests"
deps: []
blocks: []
acs: []
files_hint: ["e2e/csp.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05-2 F17"
status: "done"
step: "COMMIT"
---

# T26 — Поведінкова перевірка відсутності поліфіла modulepreload замість regex по бандлу

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F17 повторного рев'ю — [review-2026-12-05-2.md](../_review/review-2026-12-05-2.md).

## Why

Regex по тексту бандла хибно впаде з першим `import()`: Vite вбудовує той самий фрагмент у `__vitePreload` і за `polyfill: false`.

## Inlined context

ADR-0008. Через `page.addInitScript` підмінити `DOMTokenList.prototype.supports = () => false` (браузер без нативного modulepreload).

## Edge cases

| Case | Expected |
|---|---|
| Браузер без нативного modulepreload | жодного порушення CSP `connect-src` і жодного запиту з `resourceType() === "fetch"` |

## Definition of Done

- [x] Тест у `e2e/csp.spec.ts` перевіряє поведінку (емуляція без modulepreload → немає `connect-src`-порушень і `fetch`-запитів), regex по бандлу прибрано
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
