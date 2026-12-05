---
id: T13
title: "Декодувати в CI п'ять зразків актуального коду й переконатися, що демо-код і застарілий код не декодуються"
layer: "tests"
deps: ["T7"]
blocks: []
acs: ["AC-09", "AC-03", "AC-05"]
files_hint: ["e2e/decode.spec.ts", "package.json", "pnpm-lock.yaml"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"   # measured: 54 inlined lines
status: "done"
step: "COMMIT"
---

# T13 — Декодувати в CI п'ять зразків актуального коду й переконатися, що демо-код і застарілий код не декодуються

## Place in the sequence

- **Blocked by:** T7 — Зібрати сторінку в `App`: `useReducer(editorReducer)`, демо-код, скидання на `pageshow`, розкладка · **Blocks:** — · **Wave:** 5 — перевіряє зібрану сторінку на `vite preview`.
- **Lane:** shares `package.json`, `pnpm-lock.yaml` with T2, T11 — serialized.

## Why (user story)

> **As a** відвідувач
> **I want** кодувати кирилицю, емодзі й текст із пробілами рівно так, як я його ввів
> **So that** відсканований код повертає саме мій текст
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Задача автоматично доводить «рівно те, що ввели» для кирилиці, емодзі й кінцевого пробілу, і що приглушений код камера не прочитає.

## Inlined context

> | Читабельність актуального коду | 5/5 зразків (латинське посилання, кирилиця, емодзі, кінцевий пробіл, вміст максимальної довжини) декодуються назад у вхід символ у символ | автоматичне декодування відрендереного коду в CI + ручне сканування камерами iOS і Android перед ship |
>
> — `spec.md §6, NFR «Читабельність актуального коду», verbatim` · full text: [spec.md](../spec.md)

> **How verify:** автоматичне декодування відрендереного коду в CI декодером із підтримкою UTF-8 у байтовому режимі (dev-залежність, обирає `plan-tests`) + ручне сканування камерами iOS і Android перед `ship`. … e2e-спроба декодувати знімок прев'ю в станах «приклад» і «застарілий» має провалитися.
>
> — `sad.md §10, QG-1, abridged` · full text: [sad.md](../sad.md)

> | R1. Код версії 40 (вміст біля межі 2331 байт) має модулі ≈ 2 CSS-пікселі в прев'ю телефона й може не сканутися з екрана | Medium | Ручне сканування зразка максимальної довжини камерами iOS і Android перед `ship` (QG-1); якщо не вдається — переглянути ADR-0002 (обмежити максимальну версію) | Fedichkin Denis |
> | R3. Приглушення не заважає камері розпізнати демо-код чи застарілий код (AC-03, AC-05) | Medium | e2e-спроба декодування має провалитися (QG-1) + ручна спроба камерою; вигляд приглушення вирішує `screens` (spec §8 OQ3) | Fedichkin Denis |
>
> — `sad.md §11, R1, R3, verbatim` · full text: [sad.md](../sad.md)

> **Chosen:** рівень M, версії 1–40, байтовий режим UTF-8 без ECI.
>
> — `adr/0002-encode-utf8-bytes-ecc-m-up-to-version-40.md §Decision outcome, ADR-0002, abridged` · full text: [0002-encode-utf8-bytes-ecc-m-up-to-version-40.md](../adr/0002-encode-utf8-bytes-ecc-m-up-to-version-40.md)

Декодер обирає `/sdd:plan-tests`; якщо `test-plan.md` ще не назвав його — обрати dev-залежність, що декодує байтовий режим як UTF-8, і записати вибір у коміті.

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

### AC-09 — domain invariant

> **Given** відвідувач увів «Привіт, світ 👋 » із пробілом у кінці
> **When** він сканує актуальний код звичайною камерою телефона
> **Then** він отримує рівно той самий текст, символ у символ: з кирилицею, емодзі та кінцевим пробілом (інваріант «рівно те, що ввели»). Поле введення багаторядкове: переноси рядків кодуються як LF, а текст іде в QR-код без Unicode-нормалізації, рівно таким, яким його тримає поле
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-03 — happy path

> **Given** відвідувач щойно відкрив сторінку
> **When** він ще нічого не ввів
> **Then** поле порожнє й містить підказку, а прев'ю показує приглушений демо-код із позначкою «приклад»; приглушений демо-код не розпізнається камерою телефона з екрана
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-05 — error

> **Given** прев'ю показує актуальний код
> **When** відвідувач дописує чи вставляє текст, і вміст перестає вміщуватися в QR-код
> **Then** під полем з'являється пояснення, що текст задовгий для QR-коду і його треба скоротити; прев'ю показує попередній код приглушеним із позначкою «застарілий» так, що камера телефона не розпізнає його з екрана; текст у полі не обрізається. Місце для пояснення під полем зарезервоване заздалегідь, тож його поява не зсуває ні прев'ю, ні решту сторінки.
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Додати dev-залежність декодера QR (+ PNG-декодер, якщо потрібен) — `package.json`, `pnpm-lock.yaml`
- [ ] Хелпер: знімок елемента `role=img` (`locator.screenshot()`) → пікселі → декодер → рядок або «не розпізнано» — `e2e/decode.spec.ts`
- [ ] П'ять зразків spec §6, включно з `Привіт, світ 👋 ` з кінцевим пробілом і вмістом рівно 2331 байт: декодований рядок `===` введеного — `e2e/decode.spec.ts`
- [ ] Стан `demo` і стан `stale`: декодування має провалитися — `e2e/decode.spec.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Зразок 2331 байт не декодується при DPR 1 | знімати з `deviceScaleFactor` телефона (3); якщо й тоді не декодується — це R1: зупинитись і ескалювати перегляд ADR-0002, а не послаблювати тест |
| Декодер повертає Latin-1 замість UTF-8 | декодер не підходить (вимога QG-1), замінити |
| Демо-код або застарілий код декодується | тест червоний: смуга не виконує вимогу R3 — повернутися до `screens.md` «Приглушення», не міняти тест |
| Переноси рядка в зразку | декодований рядок містить LF (`\n`), без `\r` |

## Definition of Done

- [ ] `e2e/decode.spec.ts` проходить у `pnpm test:e2e`: 5/5 зразків декодуються символ у символ; `demo` і `stale` не декодуються
- [ ] every Hard Rule inlined above still holds
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean (+ `pnpm test:e2e` for e2e/ui-wiring tasks)
