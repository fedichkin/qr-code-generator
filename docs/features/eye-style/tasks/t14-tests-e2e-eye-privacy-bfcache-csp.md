---
id: "T14"
title: "e2e: налаштування очей не пишуться в адресу / сховище / мережу, перезавантаження дає квадрати й «Same as module color», bfcache зберігає їх, 0 порушень CSP"
layer: "tests"
deps: ["T8"]
blocks: []
acs: ["AC-14"]
files_hint: ["e2e/eye-style-privacy.spec.ts", "e2e/eye-style-bfcache.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

<!-- To the executing agent: work from what is inlined here. If a slice is insufficient, ambiguous,
or contradicts the code in front of you, open the named file for the full text and follow that.
Do not invent the missing part. -->

# T14 — e2e: налаштування очей не пишуться в адресу / сховище / мережу, перезавантаження дає квадрати й «Same as module color», bfcache зберігає їх, 0 порушень CSP

## Place in the sequence

- **Blocked by:** T8 — Підключити `EyeShapeSettings` в області `settings` `App` під `DotShapeSettings` · **Blocks:** — · **Wave:** 4 — Четверта хвиля: після сторінки T8.
- **Lane:** own lane.

## Why (user story)

> **As a** відвідувач
> **I want** щоб сторінка ніде не зберігала й не передавала форми й колір зіниці
> **So that** після перезавантаження чи нового відкриття сторінки наступна людина на тому самому пристрої бачить стандартні очі
>
> — `spec.md §4, US-07, verbatim` · full text: [spec.md](../spec.md)

Задача доводить, що налаштування очей не лишаються після відвідувача.

## Inlined context

> **SCR-01 `restored · bfcache`.** Відвідувач повертається «Назад» чи «Вперед», і браузер відновлює сторінку з кешу «назад/вперед» (`pageshow` з `persisted`). Вміст стерто (скидання редуктора кроку 2, прев'ю — демо-код). Форми очей, колір зіниці, інші кольори й форма крапок лишаються: демо-код намальовано збереженими очима в застосованих кольорах, приглушений під «Example». Позначки лишаються на збережених варіантах. Локальний стан поля зіниці (незастосований текст і пояснення) такий, як був до переходу. Налаштування очей не пишуться ні в адресу, ні в `localStorage` / `sessionStorage` / cookies, ні в мережу; окремого механізму збереження немає. AC-14; Flow 5 (`else` кеш); ux-flows US-07 (вузол B) *Components:* ContentInput, QrPreview, ColorSettings, ColorField, NEW: EyeShapeSettings, NEW: ShapeOptions, NEW: EyeThumbnail.
>
> — `screens.md SCR-01, state «restored · bfcache», verbatim (table cells joined)` · full text: [screens.md](../screens.md)

> **Content-Security-Policy.** Без змін і без послаблень (ADR-0008 кроку 2). Колір зіниці — `#rrggbb` після `parseHexColor` у presentation-атрибуті `fill`. `shape-rendering` — presentation-атрибут, а не `style=`. e2e проти production-збірки ловить порушення CSP у консолі й мережеві запити під час зміни очей.
>
> — `sad.md §8, «Content-Security-Policy», verbatim` · full text: [sad.md](../sad.md)

> **Робота під production-політикою безпеки** — 0 порушень політики безпеки сторінки й 0 мережевих запитів під час зміни налаштувань очей. *Measurement:* e2e проти production-збірки
>
> — `spec.md §6, «Робота під production-політикою безпеки», verbatim (table cells joined)` · full text: [spec.md](../spec.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-14 — authorization

> **Given** відвідувач обрав рамку «коло», зіницю «коло» й власний колір зіниці
> **When** він перезавантажує сторінку або відкриває її знову, зокрема інша людина на тому самому пристрої
> **Then** очі знову квадратні, а зіниця — «як колір модулів»: сторінка не зберігає налаштування очей ні в адресі сторінки, ні в сховищі браузера, а їх зміна не звертається до мережі. Якщо після «назад» чи «вперед» браузер відновлює сторінку з кешу «назад/вперед», вміст стирається (крок 2), а налаштування очей, як кольори й форма крапок, лишаються: вони не є приватними даними. Якщо браузер завантажує сторінку наново, вибраними позначено квадрати й «як колір модулів», а не значення, які браузер міг відновити в групах перемикачів чи полі кольору. Окремого механізму, що зберігає налаштування очей для цих кнопок, немає
>
> — `spec.md §5, AC-14, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] Приватність і CSP за зразком `e2e/dot-shape-privacy.spec.ts` / `e2e/csp.spec.ts` — `e2e/eye-style-privacy.spec.ts`
- [ ] bfcache за зразком `e2e/dot-shape-bfcache.spec.ts`; перезавантаження зі звіркою `checked` — `e2e/eye-style-bfcache.spec.ts`

## Edge cases

| Case | Behaviour |
|---|---|
| Браузер відновлює значення форм після reload | контрольований `checked` показує квадрати й «Same as module color» |

## Definition of Done

- [ ] Обидві специфікації проходять проти production-збірки: після виборів адреса, `localStorage` / `sessionStorage` / cookies порожні, 0 мережевих запитів і 0 порушень CSP у консолі; перезавантаження — квадрати й «Same as module color» `checked`; відновлення з bfcache — вміст стерто, очі й колір зіниці лишаються.
- [ ] every Hard Rule inlined above still holds (чисте ядро без React/DOM, фіча не імпортує фічу, лише токени, без `style=`)
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test` clean; `pnpm build` + `pnpm test:e2e` clean
