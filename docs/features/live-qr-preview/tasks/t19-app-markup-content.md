---
id: T19
title: "App-тест: вміст-розмітка (`<script>`, `<img onerror>`) не потрапляє в DOM прев'ю"
layer: "tests"
deps: []
blocks: []
acs: []
files_hint: ["src/app/App.test.tsx"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-05 F5"
status: "done"
step: "COMMIT"
---

# T19 — App-тест: вміст-розмітка (`<script>`, `<img onerror>`) не потрапляє в DOM прев'ю

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F5 рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

Сценарій зловживання spec §6.1 перевірено лише на рівні `renderSvg`, не через UI.

## Inlined context

spec §6.1, сценарій зловживання (n/a AC).

## Edge cases

| Case | Expected |
|---|---|
| `<img src=x onerror="window.__pwned=1">` | немає `img` у прев'ю, `window.__pwned` undefined |

## Definition of Done

- [ ] App-тест вводить `<script>`/`<img src=x onerror=…>` через поле; у документі не з'являється нових `script`/`img`, назва прев'ю — «QR code for your text»
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
