---
id: T5
title: "Створити примітиви C3 `Button` та `Icon` у `src/shared/ui`"
layer: "ui"
deps: ["T3"]
blocks: ["T7", "T10", "T12", "T13"]
acs: ["AC-13"]
files_hint: ["src/shared/ui/Button/", "src/shared/ui/Icon/", "package.json", "pnpm-lock.yaml"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T5 — Створити примітиви C3 `Button` та `Icon` у `src/shared/ui`

## Place in the sequence

- **Blocked by:** T3 — Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень · **Blocks:** T7 — Надати `ColorSettings` вигляд SwatchPicker C3 і віддати дані підсумку «Colors», T10 — Надати `DownloadActions` вигляд C3 (PNG, потім SVG) і додати `BarPngAction`, T12 — Надати `ReadabilityWarning` вигляд WarningPanel і додати `WarningSummary`, T13 — Створити `Accordion` і `holdScrollAnchor` у `src/app` · **Wave:** 3. Після токенів T3. Потрібна діям завантаження, кольорам, акордеону й попередженню.
- **Lane:** own lane (перетини файлів з іншими задачами вже впорядковано через `deps`).

## Why (user story)

> **As a** відвідувач
> **I want** щоб порядок фокуса, групи вибору, акордеони й оголошення працювали з клавіатури та зчитувача екрана
> **So that** я можу користуватися сторінкою без миші й без зору
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Кнопки й іконки C3 отримують одну реалізацію з доступністю v1.

## Inlined context

> - `Button` — варіанти C3 `primary` / `outline` / `soft` / `plain` і розміри; недоступна кнопка — `aria-disabled`, як у v1. Потрібна `download-qr` (PNG, SVG), `colors` («Reset colors», «Swap colors») і смужці прев'ю (PNG).
>
> — `sad.md §5, «Button», verbatim` · full text: [sad.md](../sad.md)

> - `Icon` — обгортка над поштучними імпортами `@tabler/icons-react` (18 / 16 px, stroke 2), біля тексту `aria-hidden`.
>
> — `sad.md §5, «Icon», verbatim` · full text: [sad.md](../sad.md)

> **Hard rule:**
>
> | Іконки | Лише `src/shared/ui/Icon` над поштучними імпортами `@tabler/icons-react`, 18 / 16 px, stroke 2; біля тексту `aria-hidden`; кнопка лише з іконкою має `aria-label` | SAD §2; `docs/design-system.md` §Token source «C3 іконки» |
>
> — `sad.md §8, «Іконки», verbatim` · full text: [sad.md](../sad.md)

> Крок 8 додає одну: `@tabler/icons-react` із закріпленою версією, як вимагає канон (`docs/design-system.md` §Token source «C3 іконки»). Іконки імпортуються поштучно лише в примітиві `src/shared/ui/Icon`, тож у збірку потрапляють тільки використані контури.
>
> — `sad.md §2, «Runtime-залежності», abridged` · full text: [sad.md](../sad.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Зразок правил: `docs/v2.0/qr-design-system/components/Button/README.md` і `components/Icon/README.md`. Код каталогу не імпортується.
- У кроці 8 потрібні `download`, `chevron-down`, `check`, `lock`, `alert-circle`.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-13 — happy path

> **Given** відвідувач користується сторінкою лише з клавіатури або зі зчитувачем екрана, на десктопі й на телефоні
> **When** він проходить сторінку клавішею Tab від початку до кінця, рухається стрілками всередині груп кольору й форм і відкриває та закриває акордеони
> **Then** порядок фокуса збігається з порядком на телефоні з AC-02. Зразки кольору й варіанти форм — групи радіокнопок із підписом: стрілки змінюють вибір усередині групи, а Tab переходить до наступної групи (D9, як у v1). Заголовок акордеона — кнопка, яку зчитувач називає разом із підсумком і станом «розгорнуто» чи «згорнуто». Підсумок «Colors» зчитувач чує словами: назви вибраних зразків v1 у порядку модулі, фон, зіниця (наприклад, «Black, White, Same as module color»); власний колір — його hex-кодом, зіниця «як колір модулів» — підписом v1 «Same as module color». Структура заголовків: «Make a QR code» — заголовок рівня 1, «Pick a look» — рівня 2, кнопка кожного акордеона («Colors», «Shapes») стоїть у заголовку рівня 3. Усередині «Shapes» заголовок групи «Dot shape» має рівень 4, а названа область «Corner eyes» лишається із заголовком рівня 4 і заголовками рівня 5 «Frame shape» і «Pupil shape»; назви груп («Module color», «Background color», «Pupil color», «Dot shape», «Frame shape», «Pupil shape») такі самі, як у v1. Смужка прев'ю — лише для дотику: вона не потрапляє у фокус клавіатури й прихована від зчитувача екрана, а все, що в ній є (код, попередження, дія PNG), зчитувач і клавіатура отримують у картці прев'ю. Тому смужка не змінює ні порядку фокуса, ні переліку кнопок і зображень сторінки. Обвідку фокуса видно на кожному елементі, і на теракотовій шапці, і на світлих картках. Жоден елемент шапки не потрапляє у фокус двічі, а прихованих зчитувачем елементів у фокусі немає
>
> — `spec.md §5, AC-13, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] Додати `@tabler/icons-react` із точною версією.
- [x] `Icon`: поштучні імпорти, `size` 18 / 16, stroke 2, `aria-hidden`.
- [x] `Button`: `variant` `primary` / `outline` / `soft` / `plain`, `size` `lg` 52 / `md` 44 / `sm` 40, `type="button"`, решта атрибутів і `ref` передаються далі; недоступна — `aria-disabled` і прозорість 0.45.
- [x] Компонентні тести на роль, назву, `aria-disabled` і передавання атрибутів.

## Edge cases

| Case | Behaviour |
|---|---|
| `aria-disabled` кнопка | лишається у фокусі й у порядку Tab; натискання ігнорує власник обробника, як у v1 |
| Кнопка лише з іконкою | вимагає `aria-label` |
| Довгий текст | переноситься, кнопка росте, а не обрізає |

## Definition of Done

- [x] Тести `Button` та `Icon` зелені
- [x] У бандл потрапляють лише використані іконки: бюджет JS у `pnpm build` тримається
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
