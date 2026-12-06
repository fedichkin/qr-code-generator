---
id: T11
title: "Перевірити в e2e доступність чотирьох станів (axe), CLS = 0 і відсутність дій отримання коду"
layer: "tests"
deps: ["T7"]
blocks: []
acs: ["AC-08", "AC-11"]
files_hint: ["e2e/a11y-layout.spec.ts", "package.json", "pnpm-lock.yaml"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 45 inlined lines
status: "done"
step: "COMMIT"
---

# T11 — Перевірити в e2e доступність чотирьох станів (axe), CLS = 0 і відсутність дій отримання коду

## Place in the sequence

- **Blocked by:** T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · **Blocks:** — · **Wave:** 5 — перевіряє зібрану сторінку на `vite preview`.
- **Lane:** shares `package.json`, `pnpm-lock.yaml` with T2, T13 — serialized.

## Why (user story)

> **As a** відвідувач
> **I want** бачити поруч із полем, що текст не вміщується в QR-код, і що код у прев'ю застарів
> **So that** я скорочую текст і не плутаю старий код із новим
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

Задача доводить, що зчитувач екрана отримує назву стану й одне ввічливе оголошення на появу пояснення, розкладка не зсувається, а неактуальний код не можна отримати власними засобами сторінки.

## Inlined context

> | Стабільність розкладки під час введення | зсув розкладки (CLS) = 0 за сценарій «ввести 500 латинських символів, що вміщуються в QR-код» і за появу/зникнення пояснення «задовгий»; поле має фіксовану висоту з внутрішнім скролом, місце для пояснення зарезервоване | той самий e2e-сценарій |
> | Доступність | 0 порушень рівня serious/critical | автоматична a11y-перевірка (axe) в e2e на чотирьох станах прев'ю: актуальний, демо, застарілий, немає коду |
>
> — `spec.md §6, NFR «Стабільність розкладки», «Доступність», verbatim` · full text: [spec.md](../spec.md)

> **How verify:** автоматична a11y-перевірка (axe) в e2e на чотирьох станах прев'ю; компонентний тест live-регіону (текст з'являється раз на появу й не змінюється між клавішами); ручний Lighthouse перед `ship`.
>
> — `sad.md §10, QG-A, verbatim` · full text: [sad.md](../sad.md)

> для AC-08 у цьому кроці тест перевіряє відсутність на сторінці будь-якої дії отримання коду, а заборону завантаження в неактуальних станах тестує крок 3
>
> — `spec.md §7, KPI «Покриття AC автотестами», abridged` · full text: [spec.md](../spec.md)

Назви станів (`aria-label`): «QR code for your text» / «Example QR code» / «Outdated QR code» / «No QR code»; слот — `aria-live="polite"` (`screens.md` §SCR-01, abridged).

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

### AC-08 — cross-context

> **Given** прев'ю показує демо-код, застарілий код або стан «немає коду»
> **When** відвідувач шукає спосіб отримати код поза прев'ю
> **Then** сторінка не пропонує жодного власного способу це зробити (кнопки, копіювання): результатом відвідувача може бути лише актуальний код. У цьому кроці сторінка взагалі не має таких дій; з кроку 3 правило стає контрактом: дія завантаження в цих станах недоступна. Засоби самого браузера (знімок екрана, меню зображення) — поза межами цього AC.
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

### AC-11 — error

> **Given** відвідувач користується зчитувачем екрана
> **When** вміст стає задовгим або прев'ю змінює стан
> **Then** прев'ю має текстову назву поточного стану (актуальний код, приклад, застарілий або немає коду), а пояснення про задовгий текст озвучується ввічливо (не перериваючи поточного мовлення зчитувача) один раз на кожну появу, а не на кожну клавішу; якщо пояснення зникло й з'явилося знову, воно знову озвучується один раз. Зміни стану прев'ю самі по собі не озвучуються автоматично: їх видно з текстової назви прев'ю
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Додати dev-залежність `@axe-core/playwright` (тестова dev-залежність не порушує обмеження sad §2) — `package.json`, `pnpm-lock.yaml`
- [ ] axe на кожному з чотирьох станів: 0 порушень `serious`/`critical` — `e2e/a11y-layout.spec.ts`
- [ ] CLS: `PerformanceObserver` `layout-shift` (рахувати всі зсуви, включно з `hadRecentInput: true`: зсув під час введення — саме те, що перевіряється) за введення 500 латинських символів і за появу/зникнення пояснення = 0 — `e2e/a11y-layout.spec.ts`
- [ ] AC-11: назва `role=img` у кожному стані; слот з `aria-live="polite"`; текст слота не змінюється між натисканнями в `too-long` — `e2e/a11y-layout.spec.ts`
- [ ] AC-08: у кожному з чотирьох станів 0 елементів з ролями `button`, `link`, `menuitem` — `e2e/a11y-layout.spec.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Порушення axe рівня `moderate`/`minor` | не валить тест, але виводиться в лог |
| Внутрішній скрол поля при 500 символах | не є зсувом розкладки; CLS лишається 0 |
| Засоби браузера (знімок екрана, меню зображення) | поза межами AC-08, не перевіряються |

## Definition of Done

- [ ] `e2e/a11y-layout.spec.ts` проходить: axe 0 serious/critical на чотирьох станах; CLS = 0 в обох сценаріях; жодної дії отримання коду в жодному стані
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
