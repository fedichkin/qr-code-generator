---
id: "T12"
title: "e2e `readability-privacy.spec.ts`: перезавантаження → чорне на білому без попередження, нічого в адресі й сховищі, 0 мережевих запитів і 0 порушень CSP; відновлення з bfcache — банер за кольорами без нового оголошення"
layer: "tests"
deps: ["T7"]
blocks: []
acs: ["AC-12"]
files_hint: ["e2e/readability-privacy.spec.ts", "e2e/support/readability.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T12 — e2e: приватність, кеш «назад/вперед» і CSP

## Place in the sequence

- **Blocked by:** T7 — попередження на сторінці · **Blocks:** — · **Wave:** 6 — паралельно з T8–T10, T13.
- **Lane:** `e2e/support/readability.ts` спільний з T9–T11, T13 — серіалізовано через спільний файл.

## Why (user story)

> **As a** відвідувач
> **I want** щоб сторінка ніде не зберігала й не передавала мої кольори чи факт попередження
> **So that** наступна людина на тому самому пристрої бачить стандартний код без попередження
>
> — `spec.md §4, US-06, verbatim` · full text: [spec.md](../spec.md)

Задача доводить у браузері, що попередження нічого не лишає після відвідувача й не звертається до мережі.

## Inlined context

> | Робота під production-політикою безпеки | 0 порушень політики безпеки сторінки й 0 мережевих запитів під час зміни кольорів і показу попередження | e2e проти production-збірки |
>
> — `spec.md §6, «Робота під production-політикою безпеки», verbatim` · full text: [spec.md](../spec.md)

> | restored · bfcache | Відвідувач повертається «Назад» чи «Вперед», і браузер відновлює сторінку з кешу (`pageshow` з `persisted`). Вміст стерто (`reset` кроку 2, прев'ю — демо-код), кольори лишаються (крок 4). Банер відповідає саме цим кольорам (напр. `inversion` для білого на чорному з AC-02). `reset` зберігає `settledStyle`, тож набір `settledReasons` дорівнює останньому озвученому, і **оголошення немає**. Текст банера доступний під час навігації сторінкою. Кольори й факт попередження не пишуться ні в адресу, ні в `localStorage` / `sessionStorage` / cookies, ні в мережу. |
>
> — `screens.md SCR-01, state restored · bfcache, verbatim` · full text: [screens.md](../screens.md)

> - e2e проти production-збірки з перевіркою консолі й мережевого логу; e2e перезавантаження й bfcache з перевіркою адреси й сховища; розмір бандла в логах `pnpm build`.
>
> — `sad.md §10, QG-3 «How verify», abridged` · full text: [sad.md](../sad.md)

> Нині: шаблони — `e2e/colors-privacy.spec.ts` (адреса, сховище, мережа), `e2e/colors-bfcache.spec.ts` (`pageshow` з `persisted`), `e2e/csp.spec.ts` (порушення CSP у консолі).
>
> — `e2e/colors-privacy.spec.ts`, `e2e/colors-bfcache.spec.ts`, `e2e/csp.spec.ts`, abridged · full text: the file itself

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-12 (US-06) — authorization

> **Given** відвідувач застосував кольори з AC-02 (видно попередження про інверсію)
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** кольори знову чорне на білому, і попередження немає: сторінка не зберігає ні кольорів, ні факту попередження ні в адресі сторінки, ні в сховищі браузера, а перевірка правила не звертається до мережі. Акаунтів немає, тож попередження однакове для будь-якого відвідувача, і жоден відвідувач не може його вимкнути чи отримати інше правило. Якщо після «назад» чи «вперед» браузер відновлює сторінку з кешу «назад/вперед», кольори лишаються, як у кроці 4, а попередження відповідає саме цим кольорам; таке відновлене попередження зчитувач не озвучує, але його текст доступний під час навігації сторінкою
>
> — `spec.md §5, AC-12, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `e2e/readability-privacy.spec.ts` — «Swap colors» → `inversion`; адреса без змін, `localStorage` / `sessionStorage` порожні, cookies немає; `page.reload()` → чорне на білому, банера немає.
- [ ] Там само: з першої навігації до кінця сценарію (кілька змін кольорів, поява й зникнення попередження) — 0 запитів після початкового завантаження збірки й 0 повідомлень про порушення CSP у консолі.
- [ ] Там само: bfcache — «Swap colors», перейти на іншу сторінку того самого походження й `goBack()`; `pageshow.persisted === true` → банер `inversion` видно, текст області оголошень не змінився після відновлення.
- [ ] `e2e/support/readability.ts` — перевикористати помічники (додати бракуючі).

## Edge cases

| Case | Behaviour |
|---|---|
| Браузер не поклав сторінку в bfcache (`persisted === false`) | тест пропускає гілку bfcache з поясненням, як `colors-bfcache.spec.ts` |
| Нове відкриття в новій вкладці того самого контексту | чорне на білому, без попередження |

## Definition of Done

- [ ] `pnpm test:e2e -- readability-privacy` проходить проти production-збірки; `csp.spec.ts`, `colors-privacy.spec.ts`, `colors-bfcache.spec.ts` зелені.
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean
