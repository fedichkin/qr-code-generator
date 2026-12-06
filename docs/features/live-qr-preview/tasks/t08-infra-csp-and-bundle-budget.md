---
id: T8
title: "Додати в production-збірку CSP-meta без вихідних запитів і перевірку бюджету JS 120 kB gzip"
layer: "infra"
deps: []
blocks: ["T12"]
acs: ["AC-10"]
files_hint: ["vite.config.ts", "tsconfig.node.json", "e2e/csp.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 44 inlined lines
status: "done"
step: "COMMIT"
---

# T8 — Додати в production-збірку CSP-meta без вихідних запитів і перевірку бюджету JS 120 kB gzip

## Place in the sequence

- **Blocked by:** — · **Blocks:** T12 — Перевірити в e2e, що вміст не залишає браузер: адреса, сховище, мережа, перезавантаження, «Назад/Вперед» · **Wave:** 1 — без залежностей: стартує одразу, паралельно з іншими задачами хвилі 1.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб введений вміст ніде не зберігався й нікуди не надсилався
> **So that** я без побоювань кодую приватні посилання чи текст
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача робить технічно неможливим надсилання вмісту з production-сторінки (CSP `connect-src 'none'`) і не дає бандлу перевищити бюджет, від якого залежить чутливість.

## Inlined context

> **Chosen:** CSP-meta лише в production-збірці. Політика:
>
> ```
> default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self' data: blob:
> ```
>
> - `connect-src 'none'` блокує `fetch`, XHR, WebSocket і `sendBeacon` з будь-якого коду, включно із залежностями.
> - `default-src 'self'` забороняє інлайнові скрипти й стилі та сторонні джерела; Vite в production виносить CSS у файл, а SVG використовує атрибути представлення (`fill`), а не `style`.
> - `img-src 'self' data: blob:` залишає місце для растеризації SVG у PNG у кроці 3.
> - `frame-ancestors` у meta не працює й не задається.
> - e2e на `vite preview` збирає з консолі порушення CSP і падає на будь-якому.
>
> — `adr/0008-enforce-no-egress-csp-meta-in-production-build.md §Decision outcome, ADR-0008, verbatim` · full text: [0008-enforce-no-egress-csp-meta-in-production-build.md](../adr/0008-enforce-no-egress-csp-meta-in-production-build.md)

> - Перевірка бюджету вбудована в наявний етап build: `pnpm build` після `vite build` порівнює gzip-розмір початкового JS у `dist/` з бюджетом 120 kB, і перевищення валить збірку. Шість етапів CI не змінюються (`CLAUDE.md`, spec §7). Реалізацію (скрипт у `build` чи плагін Vite, без нової runtime-залежності) обере `tasks`; вивід Vite з розмірами в лозі `pnpm build` лишається (метод виміру spec §6).
>
> — `sad.md §7, Monitoring, бюджет, verbatim` · full text: [sad.md](../sad.md)

> | Початкове завантаження JS | ≤ 120 kB gzip | розмір бандла в логах `pnpm build` |
>
> — `spec.md §6, NFR «Початкове завантаження JS», verbatim` · full text: [spec.md](../spec.md)

**Рішення `tasks` (sad §7 делегував):** бюджет — плагін Vite у `vite.config.ts` (хук `generateBundle`, `node:zlib` `gzipSync` над entry-чанком і його статичними імпортами; `this.error` при перевищенні). Так не змінюються ні `package.json`, ні шість етапів CI, і задача не ділить lane з T2/T11/T13.

> Vite `base` is `/qr-code-generator/` (GitHub Pages subpath); keep asset paths relative to it.
>
> — `CLAUDE.md §Constraints, base, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [data-model.md](../data-model.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-10 — authorization

> **Given** відвідувач увів вміст
> **When** він перезавантажує сторінку або інша людина відкриває її на своєму пристрої
> **Then** введеного вмісту ніде не видно: поле порожнє, прев'ю показує демо-код, а вміст не потрапив ні в адресу сторінки, ні в збережені дані браузера, ні за межі браузера. Це стосується й власних механізмів браузера: поле вимикає автозаповнення та перевірку правопису (щоб текст не потрапляв в історію підказок і в хмарну перевірку правопису), а після перезавантаження чи повернення на сторінку кнопками «Назад/Вперед» поле завжди порожнє
>
> — `spec.md §5, AC-10, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Плагін з `apply: 'build'` і `transformIndexHtml`, що додає `<meta http-equiv="Content-Security-Policy" content="…">` з політикою ADR-0008 дослівно; dev-сервер без змін — `vite.config.ts`
- [ ] Плагін бюджету: gzip-розмір початкового JS ≤ 120 kB, інакше збірка падає з числом і бюджетом у повідомленні — `vite.config.ts`
- [ ] Якщо плагіни винесено в окремі файли — додати їх до `include` — `tsconfig.node.json`
- [ ] e2e: production-сторінка має meta з точною політикою; під час завантаження й введення тексту в консолі 0 повідомлень про порушення CSP — `e2e/csp.spec.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| `pnpm dev` | CSP-meta немає (HMR потребує WebSocket та інлайнових скриптів) |
| `vite build` + `vite preview` | meta присутня в `dist/index.html`, сторінка працює (React, CSS Modules) без порушень CSP |
| Початковий JS > 120 kB gzip | `pnpm build` завершується ненульовим кодом із розміром у повідомленні |
| Будь-яке порушення CSP у консолі | `e2e/csp.spec.ts` падає (R8: зміна політики — лише через перегляд ADR-0008) |

## Definition of Done

- [ ] `pnpm build` зелений і друкує фактичний gzip-розмір початкового JS проти 120 kB; штучне зниження бюджету в локальному прогоні валить збірку
- [ ] `e2e/csp.spec.ts` проходить на `vite preview`: meta з політикою ADR-0008 дослівно, 0 порушень CSP
- [ ] Шість етапів CI і `package.json` → `scripts` не змінені
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
