---
id: T14
title: "Створити фічу `preview-bar` як оболонку зі слотами"
layer: "ui"
deps: ["T3"]
blocks: ["T15", "T17"]
acs: ["AC-05", "AC-08"]
files_hint: ["src/features/preview-bar/"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T14 — Створити фічу `preview-bar` як оболонку зі слотами

## Place in the sequence

- **Blocked by:** T3 — Перенести токени C3 у `tokens.css` і додати тест відповідності та сканер прямих значень · **Blocks:** T15 — Перебудувати оболонку `App`: картка прев'ю, дві колонки, «Pick a look», рядок про приватність, T17 — Підключити смужку прев'ю в `App`: слоти, повернення до картки, утримання якоря · **Wave:** 3. Після токенів T3. Має бути готова до T15, бо її тест виміру висоти замінює тест `--warning-height`, який T15 прибирає.
- **Lane:** own lane (перетини файлів з іншими задачами вже впорядковано через `deps`).

## Why (user story)

> **As a** відвідувач
> **I want** щоб на телефоні, поки я гортаю налаштування, зверху лишалася смужка прев'ю з живою мініатюрою, дією PNG і попередженням під нею
> **So that** наслідок кожного дотику видно одразу, а завантажити можна, не гортаючи назад
>
> — `spec.md §4, US-03, verbatim` · full text: [spec.md](../spec.md)

З'являється сама смужка: коли її видно, де вона лежить і як її не бачить зчитувач.

## Inlined context

> - **Коли видно.** Лише на `< 48rem`. Фіча смужки спостерігає квадрат прев'ю в картці через `IntersectionObserver` і показує смужку, лише коли квадрат повністю вийшов за **верх** екрана (`!isIntersecting` і нижній край ≤ верху області перегляду). Повернення квадрата на екран ховає її — той самий поріг в обох напрямках (AC-05). Коли квадрат нижче екрана, смужки немає (AC-02).
>
> — `adr/0001-replace-phone-sticky-preview-with-overlay-preview-bar.md §Decision outcome, «Коли видно», verbatim` · full text: [0001-replace-phone-sticky-preview-with-overlay-preview-bar.md](../adr/0001-replace-phone-sticky-preview-with-overlay-preview-bar.md)

> - **Накладка.** Смужка — `position: fixed` угорі з тінню `shadow-panel`; вона нічого в потоці не займає й не зсуває (AC-05, spec §6). Поки фокус у текстовому полі (поле hex-коду), смужку й попередження під нею не видно (`:has(input[type="text"]:focus)`), щоб не закривати поле над екранною клавіатурою — та сама умова, за якої v1 відкріплювала квадрат (AC-08).
>
> — `adr/0001-replace-phone-sticky-preview-with-overlay-preview-bar.md §Decision outcome, «Накладка», verbatim` · full text: [0001-replace-phone-sticky-preview-with-overlay-preview-bar.md](../adr/0001-replace-phone-sticky-preview-with-overlay-preview-bar.md)

> **Hard rule:**
>
> - **Доступність.** Корінь смужки має `aria-hidden="true"`, а її інтерактивні елементи — `tabindex="-1"`: смужка не потрапляє в порядок Tab, у дерево доступності й у перелік кнопок і зображень сторінки (AC-13). Атрибут `inert` не використовується, бо він блокує й дотик. У смужці немає жодної live-області: попередження й результат завантаження оголошуються лише з картки прев'ю, як у v1 (readability-warning ADR-0003, download-qr).
>
> — `adr/0001-replace-phone-sticky-preview-with-overlay-preview-bar.md §Decision outcome, «Доступність», verbatim` · full text: [0001-replace-phone-sticky-preview-with-overlay-preview-bar.md](../adr/0001-replace-phone-sticky-preview-with-overlay-preview-bar.md)

> - Смужка не імпортує нічого з інших фіч і з `src/core`. Вона відповідає за поріг появи, накладку, `aria-hidden`, `tabindex="-1"` для інтерактивного вмісту слотів, вимір висоти слоту попередження (змінна CSS через CSSOM) і дотик до мініатюри чи попередження (виклик `onShowPreview`).
>
> — `adr/0005-add-preview-bar-feature-as-slot-shell-composed-in-app.md §Decision outcome, «Відповідальність смужки», verbatim` · full text: [0005-add-preview-bar-feature-as-slot-shell-composed-in-app.md](../adr/0005-add-preview-bar-feature-as-slot-shell-composed-in-app.md)

> - **StickyPreviewBar** — `--surface`, `--shadow-panel`, відступи `--space-10` / `--space-16`, на всю
> ширину. Мініатюра 76px, `--radius-lg`. Праворуч рядок «Your code» (15px/700) і PNG `primary` `md` 44px,
> під ними текст стану 13px на всю ширину правої частини, місце на два рядки. Стрічка на мініатюрі — ті
> самі 40 %, текст 11px/700 Onest («Outdated» шрифтом стрічки не вміщується).
>
> — `screens.md §SCR-01 «Вигляд», StickyPreviewBar, verbatim` · full text: [screens.md](../screens.md)

**Стани екрана SCR-01, які будує чи перевіряє задача:**

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| bar · shown (phone) | `< 48rem`, квадрат прев'ю повністю вийшов за верх екрана: смужка накладкою вгорі, нічого не зсуває. Мініатюра актуального коду, «Your code», PNG. Повернення квадрата на екран ховає смужку — той самий поріг. AC-05; Critical flow 2 | StickyPreviewBar, QRPreview, Button, Icon | W8a |
| focus · hex-field (phone) | Фокус у полі «Hex code»: ні смужки, ні попередження під нею немає, поле видно над екранною клавіатурою. У картці попередження доступне зчитувачу. Після виходу з поля смужка повертається, якщо квадрат досі вище екрана. AC-08; Flow 5 | SwatchPicker, StickyPreviewBar | W9 |

— `screens.md §SCR-01, states bar · shown (phone), focus · hex-field (phone), verbatim` · full text: [screens.md](../screens.md)

**Стан коду на момент розбиття (`9e6d196`):**

- Зразок роботи з `ResizeObserver` і CSSOM — `src/features/readability-warning/ReadabilityWarning.tsx`; зразок фіктивних спостерігачів для тестів — `collapse.test.tsx` і `ReadabilityWarning.test.tsx`.

**Fallback:** якщо зрізу бракує або він суперечить коду, відкрий названий файл повністю ([spec.md](../spec.md) · [sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) і дій за ним. Не вигадуй.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

Межа задачі: Тут поріг появи, накладка й приховування на фіктивних слотах; живий вміст і повернення до картки підключає T17.

### AC-05 — happy path

> **Given** відвідувач на телефоні (360×640) бачить актуальний код і відкрив «Colors»
> **When** він гортає сторінку, доки прев'ю (квадрат коду в картці) не зникне за верхом екрана, торкається кількох зразків кольору, а потім торкається мініатюри в смужці прев'ю
> **Then** щойно нижній край прев'ю перетинає верх екрана, угорі з'являється смужка прев'ю, а коли він повертається на екран, смужка зникає (той самий поріг в обох напрямках; дії завантаження картки в цей момент ще можуть бути на екрані): жива мініатюра того самого коду, назва «Your code» і дія PNG. Вона лежить накладкою й нічого на сторінці не зсуває. Кожен дотик до зразка оновлює мініатюру в тому самому оновленні, що й прев'ю. Лічильника місця в смужці немає (це крок 10). Дотик до мініатюри прокручує сторінку назад до картки прев'ю, смужка зникає, а фокус переходить на картку прев'ю, а не на початок сторінки: картка — названа область «Preview», яка отримує фокус після дотику, але не стоїть у порядку Tab, тож наступний Tab веде до першого елемента після неї
>
> — `spec.md §5, AC-05, verbatim` · full text: [spec.md](../spec.md)

### AC-08 — happy path (edge)

> **Given** відвідувач на телефоні (360×640 чи 390×844) гортає налаштування стилю, і смужка прев'ю з попередженням видна
> **When** фокус клавіатури чи дотик потрапляє на зразок кольору, варіант форми чи поле hex-коду, зокрема коли відкривається екранна клавіатура для поля hex-коду
> **Then** елемент у фокусі ніколи не схований під смужкою прев'ю чи попередженням під нею: сторінка прокручується так, щоб його було видно повністю. Поки фокус у полі hex-коду, немає ні смужки прев'ю, ні попередження під нею, щоб над екранною клавіатурою не закривати саме поле, як у v1 з sticky-квадратом; попередження й далі доступне зчитувачу й оголошується з картки прев'ю, як у кроці 7
>
> — `spec.md §5, AC-08, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [x] `PreviewBar` з `target`, `thumbnail`, `action`, `warning`, `onShowPreview(what)`, де `what` — `'thumbnail' | 'warning'` (`screens.md` «Повернення до картки»).
- [x] Поріг: `!isIntersecting` і нижній край ≤ верху області перегляду.
- [x] Корінь `aria-hidden="true"`, інтерактивні елементи слотів `tabindex="-1"`; `inert` не використовувати.
- [x] Висота 105px як токен «app»; `--bar-warning-height` через `ResizeObserver` і CSSOM, `0px` без попередження й після розмонтування.
- [x] Сховано від `48rem` і поки фокус у текстовому полі.

## Edge cases

| Case | Behaviour |
|---|---|
| Квадрат нижче екрана | смужки немає |
| Квадрат повернувся на екран хоч частково | смужка зникає |
| `IntersectionObserver` недоступний | смужки немає, сторінка працює |
| Кнопка PNG у слоті стала недоступною | `tabindex="-1"` лишається |

## Definition of Done

- [x] Компонентні тести: поріг в обох напрямках, `aria-hidden`, `tabindex`, `onShowPreview` з потрібним аргументом, вимір висоти
- [x] Фіча не імпортує інших фіч і `src/core`
- [x] Кожен Hard rule вище й далі виконується
- [x] `pnpm typecheck`, `pnpm lint`, `pnpm format:check` чисті
