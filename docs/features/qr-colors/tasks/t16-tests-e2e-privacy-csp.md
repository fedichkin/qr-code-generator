---
id: "T16"
title: "e2e: кольори не зберігаються й не йдуть у мережу, CSP без порушень"
layer: "tests"
deps: ["T11"]
blocks: []
acs: ["AC-11"]
files_hint: ["e2e/colors-privacy.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T16 — e2e: кольори не зберігаються й не йдуть у мережу, CSP без порушень

## Place in the sequence

- **Blocked by:** T11 — кольори на сторінці · **Blocks:** — · **Wave:** 7.
- **Lane:** own lane (новий файл).

## Why (user story)

> **As a** відвідувач
> **I want** щоб сторінка ніде не зберігала й не передавала мої кольори
> **So that** після перезавантаження чи нового відкриття сторінки наступна людина на тому самому пристрої бачить стандартний вигляд коду
>
> — `spec.md §4, US-08, verbatim` · full text: [spec.md](../spec.md)

Задача доводить проти production-збірки, що кольори живуть лише на відкритій сторінці.

## Inlined context

> | Робота під production-політикою безпеки | 0 порушень політики безпеки сторінки й 0 мережевих запитів під час зміни кольорів | e2e проти production-збірки |
>
> — `spec.md §6, verbatim` · full text: [spec.md](../spec.md)

> | Content-Security-Policy | Без змін і без послаблень (ADR-0008 кроку 2). Нових ресурсів, `style=`-атрибутів чи мережевих запитів немає. e2e проти production-збірки ловить порушення CSP у консолі й мережеві запити під час зміни кольорів. |
>
> — `sad.md §8, «Content-Security-Policy», verbatim` · full text: [sad.md](../sad.md)

> Наявні патерни: `e2e/privacy.spec.ts` (адреса й сховище, мережа після завантаження, перезавантаження, «Назад» з bfcache), `e2e/csp.spec.ts` (порушення CSP з консолі). Playwright `webServer` — production-збірка (`pnpm build && pnpm preview`).
>
> — `e2e/privacy.spec.ts`, `e2e/csp.spec.ts`, `playwright.config.ts, abridged`

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-11 — authorization

> **Given** відвідувач задав власні кольори
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** код знову чорний на білому: сторінка не зберігає кольори ні в адресі сторінки, ні в сховищі браузера, а зміна кольору не звертається до мережі. Якщо після «назад» чи «вперед» браузер відновлює сторінку з кешу «назад/вперед», вміст стирається (крок 2), а кольори лишаються: кольори не є приватними даними, а вміст є. Якщо браузер завантажує сторінку наново, кольори стандартні, а поля показують застосовані кольори, а не значення, які браузер міг відновити в полях. Окремого механізму, що зберігає кольори для цих кнопок, немає
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/colors-privacy.spec.ts`: після завантаження сторінки — зразок, hex + Enter, «Swap colors», «Reset colors»: адреса та сама, `localStorage` / `sessionStorage` порожні, `context.cookies()` порожні, 0 запитів (`page.on('request')`), 0 повідомлень консолі про Content Security Policy.
- [ ] Перезавантаження після власних кольорів → прев'ю `#000000` / `#ffffff`, поля «#000000» / «#ffffff», позначено Black і White; нова сторінка в тому самому контексті — те саме.
- [ ] «Назад» / «Вперед» з відновленням із bfcache (патерн `privacy.spec.ts`) → вміст порожній, кольори й поля — застосована пара.

## Edge cases

| Case | Behaviour |
|---|---|
| Chromium у тесті не відновив сторінку з bfcache | перевірити `event.persisted` як у `privacy.spec.ts`; нове завантаження → стандартні кольори (теж AC-11) |
| у SVG прев'ю з'явився атрибут `style=` | CSP його заблокує — тест на 0 порушень червоний |

## Definition of Done

- [ ] `pnpm test:e2e e2e/colors-privacy.spec.ts` зелений: 0 запитів, 0 порушень CSP, сховище й адреса без змін, перезавантаження → чорне на білому, bfcache → кольори лишились, вміст стерто
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
