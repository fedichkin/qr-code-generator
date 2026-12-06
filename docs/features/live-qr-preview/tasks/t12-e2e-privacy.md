---
id: T12
title: "Перевірити в e2e, що вміст не залишає браузер: адреса, сховище, мережа, перезавантаження, «Назад/Вперед»"
layer: "tests"
deps: ["T7", "T8"]
blocks: []
acs: ["AC-10"]
files_hint: ["e2e/privacy.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"   # measured: 35 inlined lines
status: "done"
step: "COMMIT"
---

# T12 — Перевірити в e2e, що вміст не залишає браузер: адреса, сховище, мережа, перезавантаження, «Назад/Вперед»

## Place in the sequence

- **Blocked by:** T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · T8 — Додати в production-збірку CSP-meta без вихідних запитів і перевірку бюджету JS 120 kB gzip · **Blocks:** — · **Wave:** 5 — перевіряє зібрану сторінку на `vite preview`.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб введений вміст ніде не зберігався й нікуди не надсилався
> **So that** я без побоювань кодую приватні посилання чи текст
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача доводить на production-збірці з CSP, що введений вміст ніде не видно після перезавантаження й повернення, і він нікуди не потрапляє.

## Inlined context

> **How verify:** e2e на `vite preview` (production-збірка з CSP): після введення `location.href` незмінний; `localStorage` і `sessionStorage` порожні; після завантаження сторінки мережевий лог Playwright не має жодного запиту; у консолі 0 порушень CSP; перезавантаження й «Назад/Вперед» дають порожнє поле. Юніт-тест обробника `pageshow` зі штучною подією `persisted: true` (запасний шлях, якщо headless Chromium не відновлює сторінку з bfcache). Компонентний тест атрибутів поля (`autocomplete`, `spellcheck`).
>
> — `sad.md §10, QG-3, verbatim` · full text: [sad.md](../sad.md)

> | R7. Повернення з bfcache важко відтворити в headless Chromium, а Safari поводиться інакше | Low | Юніт-тест обробника `pageshow` зі штучною подією; ручна перевірка «Назад/Вперед» в iOS Safari перед `ship` | Fedichkin Denis |
>
> — `sad.md §11, R7, verbatim` · full text: [sad.md](../sad.md)

Юніт-тест `pageshow` і компонентний тест атрибутів уже є в T7 і T5; ця задача — e2e-частина QG-3. Порушення CSP у консолі перевіряє T8 (`e2e/csp.spec.ts`).

> **Test level:**
>
> - Components: Testing Library, query by role/label, assert user-visible behaviour.
> - `e2e/*.spec.ts`: Playwright in Chromium against `vite preview` — for what jsdom cannot do
>   (canvas → PNG, file downloads).
>
> — `CLAUDE.md §Tests, test levels, verbatim` · full text: [CLAUDE.md](../../../../CLAUDE.md)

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

- [ ] Ввести вміст → `page.url()` незмінний; `localStorage.length` і `sessionStorage.length` = 0; `document.cookie` порожній — `e2e/privacy.spec.ts`
- [ ] Слухач `page.on('request')` після `load`: введення й редагування дають 0 запитів — `e2e/privacy.spec.ts`
- [ ] `page.reload()` → поле порожнє, «Example QR code» — `e2e/privacy.spec.ts`
- [ ] Перехід на іншу сторінку того ж preview-сервера і `page.goBack()` → поле порожнє, «Example QR code» — `e2e/privacy.spec.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Headless Chromium не відновлює сторінку з bfcache | e2e «Назад» все одно має дати порожнє поле (звичайне завантаження); гілку `persisted: true` покриває юніт-тест T7 |
| Запити на завантаження самої сторінки (HTML, JS, CSS) | не рахуються: лог стартує після `load` |

## Definition of Done

- [ ] `e2e/privacy.spec.ts` проходить на `vite preview`: адреса незмінна, сховища порожні, 0 мережевих запитів після завантаження, перезавантаження й «Назад» дають порожнє поле з демо-кодом
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
