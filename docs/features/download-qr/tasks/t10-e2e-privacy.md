---
id: T10
title: "e2e: приватність завантаження — ім'я, blob-адреса, вміст файлів, 0 мережевих запитів і 0 порушень CSP"
layer: "tests"
deps: ["T8"]
blocks: []
acs: ["AC-06"]
files_hint: ["e2e/download-privacy.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T10 — e2e: приватність завантаження

## Place in the sequence

- **Blocked by:** T8 — e2e: файли SVG і PNG (хелпер `e2e/support/download.ts`) · **Blocks:** — · **Wave:** 6, паралельно з T9 і T12.
- **Lane:** own lane (новий файл).

## Why (user story)

> **As a** відвідувач
> **I want** щоб ні ім'я файлу, ні історія завантажень браузера, ні мережа не розкривали мій вміст
> **So that** я спокійно кодую приватні посилання
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Задача автоматично доводить, що єдиний вихід вмісту зі сторінки не несе вмісту ні в імені, ні в адресі, ні в метаданих і не торкається мережі.

## Inlined context

> - **How verify:** e2e проти production-збірки: `download.suggestedFilename()`, `download.url()` починається з `blob:` і не містить вмісту; мережевий лог Playwright між натисканням і подією завантаження порожній; 0 повідомлень CSP у консолі; SVG-файл не містить вмісту як підрядка, PNG не має текстових чанків (`pngjs`). Ручна перевірка історії завантажень браузера перед `ship` (spec §7).
>
> — `sad.md §10, QG-2, abridged` · full text: [sad.md](../sad.md)

> | Робота під production-політикою безпеки | 0 порушень політики безпеки сторінки й 0 мережевих запитів від натискання дії до передачі файлу на збереження; мережевий запит — будь-яке звернення за межі сторінки, крім внутрішніх адрес blob: і data:, через які браузер передає файл | e2e проти production-збірки |
>
> — `spec.md §6, NFR row, verbatim` · full text: [spec.md](../spec.md)

Наявний прецедент: `e2e/csp.spec.ts` (слухач `page.on('console')` для порушень CSP) і `e2e/privacy.spec.ts` кроку 2.

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-06 — authorization

> **Given** відвідувач увів приватне посилання й завантажив обидва файли
> **When** інша людина переглядає історію завантажень браузера, теку завантажень чи властивості файлів
> **Then** вона бачить лише імена «qr-code.svg» і «qr-code.png» (з можливим суфіксом браузера для повторних файлів): записи в історії є, але ні ім'я, ні будь-яка показана адреса, з якої завантажено файл, ні метадані файлу не містять вмісту чи даних, з яких його можна відновити (крім самого зображення коду). Під час завантаження сторінка не звертається до мережі
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/download-privacy.spec.ts` з приватним посиланням-зразком (напр. `https://example.com/private?token=s3cr3t-🔑`):
  - імена: `suggestedFilename()` — рівно `qr-code.svg` / `qr-code.png`;
  - адреса: `download.url()` відповідає `^blob:http://localhost:\d+/[0-9a-f-]{36}$` і не містить ні вмісту, ні його URL-кодування;
  - SVG: текст файлу не містить вмісту, його частин (`token`, `s3cr3t`) чи URL-кодування; містить лише `<svg>`, `<rect>`, `<path>`;
  - PNG: `pngjs` / розбір чанків — немає `tEXt`, `iTXt`, `zTXt`, `eXIf`;
  - мережа: `page.on('request')` між кліком і подією `download` — лише `blob:` / `data:`;
  - CSP: 0 повідомлень консолі з «Content Security Policy» за весь сценарій;
  - сховища: `localStorage` / `sessionStorage` порожні, `location.href` не змінився.

## Edge cases

| Case | Behaviour |
|---|---|
| вміст з емодзі й `?`/`&` | не з'являється ні сирим, ні `encodeURIComponent`-кодованим у жодному полі |
| повторне завантаження | друга blob-адреса інша (новий UUID), обидві без вмісту |
| історія завантажень браузера | автоматично не перевіряється — ручний крок перед ship (spec §7) |

## Definition of Done

- [ ] `pnpm test:e2e e2e/download-privacy.spec.ts` зелений проти production-збірки: тест `AC-06: names, blob address, file bytes, storage, network and CSP carry nothing of the content`
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
