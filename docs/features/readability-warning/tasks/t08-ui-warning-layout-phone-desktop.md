---
id: "T8"
title: "Розкладка банера: на телефоні накладка під закріпленим прев'ю, на десктопі слот під діями; токен `--actions-block-size`, `--warning-height` через `ResizeObserver` і CSSOM у `scroll-padding-top`, банер visually-hidden, поки поле hex-коду у фокусі; контраст токенів попередження"
layer: "ui"
deps: ["T7"]
blocks: ["T11", "T14", "T19", "T20"]
acs: ["AC-09", "AC-11"]
files_hint: ["src/app/App.module.css", "src/shared/styles/tokens.css", "src/shared/styles/tokens.test.ts", "src/features/download-qr/DownloadActions.module.css", "src/features/readability-warning/ReadabilityWarning.tsx", "src/features/readability-warning/ReadabilityWarning.module.css", "src/features/readability-warning/ReadabilityWarning.test.tsx"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T8 — Розкладка банера на телефоні й десктопі

## Place in the sequence

- **Blocked by:** T7 — слот `warning` у `App` · **Blocks:** T11 — e2e розкладки й a11y, T14 — синхронізація дизайн-канону · **Wave:** 6 — позиціює слот, який додав T7.
- **Lane:** спільні `App.module.css` (з T7) і файли фічі (з T5, T6) — серіалізовано.

## Why (user story)

> **As a** відвідувач
> **I want** щоб вбудовані зразки кольору не викликали попередження, розкладка не стрибала, зчитувач екрана не озвучував кожен проміжний стан, а на телефоні попередження було видно разом із прев'ю
> **So that** попередження допомагає, а не заважає налаштовувати код на будь-якому пристрої
>
> — `spec.md §4, US-05, verbatim` · full text: [spec.md](../spec.md)

Задача ставить банер так, щоб він нічого не зсував і на телефоні був видний разом із кодом.

## Inlined context

> - `< 48rem` (телефон): слот `warning` — рядок сітки нульової висоти з `margin-top: calc(-1 * var(--space-4))`, що гасить зайвий проміжок сітки, тож без банера розкладка та сама, що в кроці 6. Слот `position: sticky`, `top: calc(var(--preview-size-sm) + 2 * var(--space-2))` (240 px) — одразу під закріпленим прев'ю. Банер усередині — `position: absolute`, на всю ширину колонки (328 px на 360), `z-index` вище за налаштування (`2`, прев'ю — `1`). Поки фокус у полі hex-коду — банер visually-hidden (`focus · hex-field (phone)`).
> - `≥ 48rem`: слот ділить область `preview` з прев'ю й діями (як `.actions` у кроці 3), sticky під діями: `top` і `margin-top` = `--preview-size-lg` + `--space-4` + `--actions-block-size` + `--space-4` (на десктопі `top` ще + `--space-6`). Ширина — колонка `--preview-size-lg` (320 px). Під банером у колонці нічого немає, тож його поява нічого не зсуває. […]
> - Стабільність (0 px зсуву коду й дій, AC-09): банер не займає місця в потоці на обох ширинах; дії мають сталу висоту `--actions-block-size`; квадрат прев'ю не залежить від попередження.
>
> — `screens.md SCR-01, «Розкладка», abridged` · full text: [screens.md](../screens.md)

> | focus · keyboard | […] На телефоні сфокусований елемент налаштувань прокручується нижче за прев'ю **й** банер: `scroll-padding-top` = `--preview-size-sm` + 3 × `--space-2` + `--warning-height`. Змінну `--warning-height` вимірює `ResizeObserver` і пише через CSSOM на `document.documentElement` (`style.setProperty`, не `style=` у розмітці, CSP). Без банера вона дорівнює `0px`. |
> | focus · hex-field (phone) | `< 48rem`, фокус у полі «Hex code» будь-якої групи кольору. За правилом кроку 4 прев'ю перестає бути sticky (`.editor:has(input[type='text']:focus)`), і банер теж **візуально прихований** (техніка visually-hidden, а не `display: none`), щоб не закрити поле над екранною клавіатурою. Банер лишається в дереві доступності, прихована область оголошень працює як завжди. […] `≥ 48rem` цей стан не має |
>
> — `screens.md SCR-01, states focus · keyboard, focus · hex-field (phone), abridged` · full text: [screens.md](../screens.md)

> - `--actions-block-size` — стала висота блоку DownloadActions (кнопки + проміжок + рядок стану на два рядки). `DownloadActions.module.css` резервує саме її (`block-size`), щоб відступ банера на десктопі не залежав від вмісту рядка стану. Значення обчислює `implement` з наявної розкладки кроку 3.
> - Текст і заголовок мають контраст ≥ 4.5:1 до фону банера: `--color-warning-text` на `--color-warning-bg` = 6,1:1 (юніт-перевірка в `tokens.test.ts`).
>
> — `screens.md SCR-01, «Вигляд», «Поведінка й доступність», abridged` · full text: [screens.md](../screens.md)

> Бюджет: 240 (прев'ю) + ≤ 335 (банер) = ≤ 575 ≤ 640. На 390×844: ≤ 575 ≤ 844. З 1 причиною банер ≈ 118 px, з 2 — ≈ 189 px, з 3 — ≈ 260 px.
>
> — `screens.md W3, «Бюджет», verbatim` · full text: [screens.md](../screens.md)

> **Chosen:** варіант 1. Він виконує AC-09 і AC-11, не забираючи в налаштувань місця, коли попередження немає […]. · Змінна висоти банера задається через CSSOM (`style.setProperty`), не через inline `style=` у розмітці, тож CSP ADR-0008 кроку 2 не послаблюється.
>
> — `adr/0002 §Decision outcome, abridged` + `sad.md §8, «Приватність і CSP», abridged` · full text: [ADR-0002](../adr/0002-hang-warning-as-overlay-under-pinned-preview.md)

> Нині: `DownloadActions.module.css:39` — рядок стану `min-height: calc(2 * var(--line-height-base) * var(--font-size-sm) + 2 * var(--space-2))`; `tokens.css:29-30` — `--color-warning-bg: #fff1cc`, `--color-warning-text: #7a5300`; у `tokens.test.ts` перевірки цієї пари ще немає.
>
> — `DownloadActions.module.css`, `tokens.css`, `tokens.test.ts`, abridged · full text: the file itself

**Fallback:** insufficient or contradicted by the code → read the named file in full
([sad.md](../sad.md) · [screens.md](../screens.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-09 (US-05) — happy path

> **Given** відвідувач користується зчитувачем екрана або дивиться на прев'ю, змінюючи кольори
> **When** він перетягує вибір у системному виборі кольору так, що контраст кілька разів перетинає поріг, а потім завершує вибір (підтверджує чи закриває системний вибір кольору — момент завершення визначає браузер, як в AC-05 кроку 4); або застосовує кольори, які змінюють чи не змінюють набір причин
> **Then** видиме попередження оновлюється разом із прев'ю, але зчитувач екрана озвучує його не частіше, ніж один раз за завершену зміну: під час перетягування — нічого, а після завершення вибору — лише підсумковий стан; після застосування — лише коли з'явилося попередження, змінився набір причин або попередження зникло (про зникнення — коротко, що ризику більше немає). Новий стан завжди порівнюється з останнім озвученим (або початковим «попередження немає»): перетягування, що почалося й закінчилося без попередження, нічого не озвучує, хоч би скільки разів воно перетинало поріг. Зміна кольору, яка лишає той самий набір причин, нічого не озвучує. Оголошення ввічливе — дочікується паузи й не перериває мовлення зчитувача, як пояснення кроку 4, — і містить увесь актуальний текст попередження, а не лише додану чи прибрану причину. Поява, зміна й зникнення попередження з будь-якою кількістю причин від 1 до 4 не зсувають ні код у прев'ю, ні дії завантаження. Попередження не забирає фокус і не створює зупинки клавіатури: його текст читається зчитувачем, але Tab його не відвідує
>
> — `spec.md §5, AC-09, verbatim` · full text: [spec.md](../spec.md)

### AC-11 (US-05) — happy path

> **Given** відвідувач відкрив сторінку на телефоні (Safari на iPhone або Chrome на Android) у портретній орієнтації й бачить актуальний код
> **When** він торкається зразка кольору чи «поміняти місцями», і від цього з'являється чи змінюється попередження
> **Then** код у прев'ю й попередження видно на екрані одночасно повністю, не гортаючи сторінку, за будь-якої кількості причин від 1 до 4
>
> — `spec.md §5, AC-11, verbatim` · full text: [spec.md](../spec.md)

Ця задача покриває частину «розкладка» з AC-09 (0 px зсуву, банер поза Tab) і AC-11; перевірку в браузері робить T11.

## Checklist

- [ ] `src/shared/styles/tokens.css` — `--actions-block-size` (кнопки + проміжок + рядок стану на два рядки, обчислити з наявних правил кроку 3).
- [ ] `src/features/download-qr/DownloadActions.module.css` — корінь блоку дій резервує `block-size: var(--actions-block-size)`; наявні тести й e2e кроку 3 зелені.
- [ ] `src/app/App.module.css` — `< 48rem`: `.warning` нульової висоти, `margin-top: calc(-1 * var(--space-4))`, `position: sticky`, `top` під прев'ю, `z-index: 2`; `.editor:has(input[type='text']:focus) .warning` → візуально приховано; `scroll-padding-top` додає `var(--warning-height, 0px)`. `≥ 48rem`: `.warning` в області `preview`, sticky під діями з відступом `--preview-size-lg + --space-4 + --actions-block-size + --space-4` (`top` ще + `--space-6`).
- [ ] `src/features/readability-warning/ReadabilityWarning.module.css` — банер `position: absolute`, ширина колонки, на телефоні; на десктопі в потоці слота.
- [ ] `src/features/readability-warning/ReadabilityWarning.tsx` — `ResizeObserver` на банері пише `--warning-height` через `document.documentElement.style.setProperty`; без банера — `0px`; прибирає спостерігача при демонтажі.
- [ ] `src/features/readability-warning/ReadabilityWarning.test.tsx` — з підробленим `ResizeObserver`: поява банера пише висоту, зникнення — `0px`; у розмітці немає атрибута `style=`.
- [ ] `src/shared/styles/tokens.test.ts` — `contrastRatio(--color-warning-text, --color-warning-bg) ≥ 4.5`.

## Edge cases

| Case | Behaviour |
|---|---|
| Немає причин | слот нульової висоти, розкладка кроку 6 піксель у піксель, `--warning-height: 0px` |
| 4 причини на 360×640 | прев'ю 240 + банер ≤ 335 ≤ 640 — обидва повністю видні |
| Фокус у полі hex-коду на телефоні | банер visually-hidden (не `display: none`), лишається в дереві доступності |
| Десктоп, рядок стану дій змінює текст | висота блоку дій стала (`--actions-block-size`), банер не зсувається |
| Низьке десктопне вікно 1366×768 з 4 причинами | можливе обрізання низу — ручна перевірка перед ship (`sad.md §11 R5`) |

## Definition of Done

- [ ] Компонентні тести вимірювання висоти й `tokens.test.ts` (контраст ≥ 4.5:1) проходять; наявні тести `DownloadActions` і `App` зелені.
- [ ] Наявні e2e розкладки кроків 4–6 (`a11y-layout`, `colors-a11y`, `eye-style-a11y`) зелені без правок.
- [ ] Жодного inline `style=` у розмітці; CSP не послаблено.
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean
