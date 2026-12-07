---
status: draft            # draft | approved
feature_size: "S"
tool: "code"
updated_at: "2026-12-07"
---

# Screens — download-qr

> Канонічний **маніфест екранів**: кожен екран у кожному стані. Його створює `screens` (між `api` і
> `tasks`), а читають `tasks` (кожна `ui`-задача посилається на SCR-ідентифікатори й стани),
> `implement` (будує екран у заявлених станах) і `review` (збудований екран має відповідати цьому
> документу). Наступні стадії спираються **лише на цей маніфест**.
>
> **Глосарій:** [кореневий CONTEXT](../../../CONTEXT.md) + [CONTEXT кроку 2](../live-qr-preview/CONTEXT.md).
> Терміни «актуальний код», «демо-код», «застарілий код», «немає коду», «завантажений файл» вжито
> саме в цих значеннях. Текст інтерфейсу англійський (`docs/design-system.md` §Interaction & writing
> conventions), тому він наведений дослівно в лапках.

## Source

- **Tool:** code (з `docs/design-system.md`)
- **File:** вайрфрейми вбудовані нижче, у розділі SCR-01. Деградації немає: канон і так обирає `code`.
- **Входи:** інвентар SCR з `ux-flows.md` (один екран, SCR-01); стани з spec §5 (AC-01…AC-09),
  `sad.md` §6 (Flow 1–6, гілки `alt`/`else`/`opt`) і §8 (доступність дій, рядок під кнопками,
  стабільність розкладки). Помилок контракту немає (`contracts/api-sync-report.md`: зовнішнього
  інтерфейсу немає), тож єдині помилки — коди браузерного адаптера `png-failed` і `png-timeout`
  (`sad.md` §8).
- **Spec §8 OQ3** («як дизайн-канон описує дії завантаження, точні англійські тексти») закрито тут
  у частині текстів і вигляду: див. «Мікротекст» і «Вигляд» нижче.
- **Розбіжність із каноном:** `docs/design-system.md` §Interaction & writing conventions (Empty
  states, Loading) досі робить кнопки завантаження `disabled`. Цей маніфест слідує spec §1, AC-04,
  AC-08 і `sad.md` §8: кнопки `aria-disabled="true"`, лишаються в порядку Tab, причину пояснює
  рядок під кнопками. Канон оновлює `implement` разом із реєстрацією DownloadActions (рішення
  власника, 2026-12-07; `sad.md` §11 R5).

## Screens

### SCR-01 — Сторінка генератора

Єдиний екран фічі, той самий, що в кроці 2. Крок 3 додає під прев'ю блок DownloadActions: дві кнопки
«Download SVG» і «Download PNG», під ними рядок стану із зарезервованою висотою та візуально
прихований live-регіон для озвучення результатів. Стан прев'ю — значення `PreviewState.kind`
(`demo` | `current` | `stale` | `none`, ADR-0005 кроку 2); стан дій — локальний у фічі (`idle` |
`preparing`) разом з останнім результатом (`svg-sent` | `png-sent` | `png-failed` | немає).
Завантаження не відкриває нової вкладки, не змінює адреси й не веде на інший екран.

| State | Trigger / condition | Components (from the inventory) | Source-ref |
|---|---|---|---|
| default | Відкриття сторінки, перезавантаження, повернення «Назад/Вперед»: поле порожнє, прев'ю `demo` (демо-код зі смугою «Example»). Обидві кнопки видимі на своїх місцях, `aria-disabled="true"`, у порядку Tab; рядок показує причину «Type some text first to download your code.». Натискання мишею, дотиком, Enter чи пробілом нічого не робить і нічого не озвучує; на фокусі зчитувач читає назву кнопки разом із причиною. AC-04, AC-05, AC-08; Flow 3 (`alt` demo); ux-flows US-03 | App shell, Page title, Focus ring, ContentInput, QrPreview, NEW: DownloadActions | вайрфрейми W1 (телефон), W2 (десктоп, та сама сітка) |
| empty | Відвідувач стер увесь вміст або лишив тільки пробільні символи: прев'ю знову `demo`. Вигляд і поведінка дій — як у `default`; підтвердження чи пояснення про невдалий PNG, якщо було, замінюється причиною. AC-04, AC-09; ux-flows US-03 (C → D) | App shell, Page title, Focus ring, ContentInput, QrPreview, NEW: DownloadActions | W1 (той самий вигляд, що `default`) |
| ready | Прев'ю `current`, PNG не готується, результату ще не було або його скинула зміна вмісту чи стилю. Обидві кнопки доступні; рядок порожній (висота лишається зарезервованою), розкладка не зсувається при переході з `default` / `validation · too-long`. AC-01, AC-02, AC-04 (повернення до актуального коду), AC-09; Flow 3 (кінець) | App shell, Page title, Focus ring, ContentInput, QrPreview, NEW: DownloadActions | W2 |
| validation · too-long | Вміст задовгий: прев'ю `stale` (застарілий код зі смугою «Outdated») або `none` («No code»). Кнопки `aria-disabled` як у `default`; рядок показує причину «Shorten the text to download your code.». Сюди ж потрапляє результат дії, що завершився, коли прев'ю вже стало неактуальним (гонка AC-05): рядок показує причину, а live-регіон однаково один раз озвучує результат. AC-04, AC-05, AC-08, AC-09; Flow 3 (`alt` stale або none), Flow 4 (`alt` прев'ю тепер stale або none) | App shell, Page title, Focus ring, ContentInput, QrPreview, NEW: DownloadActions | W5 |
| loading · preparing | Відвідувач натиснув «Download PNG» при `current`. Береться знімок коду й стилю; обидві кнопки `aria-disabled="true"` з виглядом недоступної кнопки; фокус лишається на «Download PNG»; рядок очищено (нове натискання прибирає попереднє підтвердження чи пояснення). Повторні натискання будь-якої з двох дій нічого не запускають і нічого не озвучують. Якщо під час підготовки вміст змінюється, прев'ю показує новий стан, а підготовка триває з тим самим знімком; якщо прев'ю стало `demo` / `stale` / `none`, рядок одразу показує відповідну причину. Межа — 5 с від натискання. Спінера чи тексту «готується» немає (рішення власника, 2026-12-07; канон §Loading). AC-03, AC-05, AC-08, AC-09; Flow 2, Flow 4, Flow 6 | App shell, Page title, Focus ring, ContentInput, QrPreview, NEW: DownloadActions | W3 |
| success | SVG передано браузеру (синхронно в обробнику натискання) або PNG готовий за 5 с і переданий браузеру. Рядок: «SVG download started.» / «PNG download started.»; live-регіон озвучує той самий текст рівно один раз; фокус на натиснутій кнопці; обидві кнопки доступні. Повідомлення не зникає за часом: лише зміна вмісту чи стилю (→ `ready` або причина) чи нове натискання (→ новий результат). Кожне натискання «Download SVG» поза підготовкою дає новий файл і нове озвучення. На телефоні після цього браузер сам зберігає файл або показує системний діалог збереження (зовнішній крок, не стан сторінки). AC-01, AC-02, AC-06, AC-07, AC-08, AC-09; Flow 1, Flow 2 (`alt` готовий за 5 с), Flow 5, Flow 6 | App shell, Page title, Focus ring, ContentInput, QrPreview, NEW: DownloadActions | W4 |
| error · png-failed | Браузер не зміг підготувати PNG (`png-failed`: помилка зображення, `toBlob` повернув `null`, виняток canvas, зокрема «забруднений» canvas у Safari) або минуло 5 с (`png-timeout`). Рядок: «Couldn't create the PNG. Try again or download the SVG.» на фоні помилки; live-регіон озвучує той самий текст один раз; жодного файлу не збережено; поле й прев'ю без змін; обидві кнопки знову доступні, фокус на «Download PNG». Зображення, готове вже після 5 с, відкидається мовчки (стан не змінюється). Обидва коди дають той самий текст. AC-03, AC-08, AC-09; Flow 2 (`else` canvas не зміг або минуло 5 с, `opt` готове після 5 с), Flow 4 | App shell, Page title, Focus ring, ContentInput, QrPreview, NEW: DownloadActions | W4 (варіант рядка «помилка») |

**Мікротекст (англійський UI, дослівно; рішення власника 2026-12-07, spec §8 OQ3):**

| Element | Text | Where it appears |
|---|---|---|
| Кнопка SVG (видимий текст = доступна назва) | «Download SVG» | завжди |
| Кнопка PNG (видимий текст = доступна назва) | «Download PNG» | завжди |
| Причина: демо-код | «Type some text first to download your code.» | рядок, `default`, `empty` (і `loading · preparing`, якщо прев'ю стало `demo`) |
| Причина: застарілий код / «немає коду» | «Shorten the text to download your code.» | рядок, `validation · too-long` (і `loading · preparing`, якщо прев'ю стало `stale` / `none`) |
| Пояснення про невдалий PNG | «Couldn't create the PNG. Try again or download the SVG.» | рядок + live-регіон, `error · png-failed` |
| Підтвердження SVG | «SVG download started.» | рядок + live-регіон, `success` |
| Підтвердження PNG | «PNG download started.» | рядок + live-регіон, `success` |

Жоден текст не містить вмісту поля (spec §6.1). Підтвердження свідомо каже «download started», а не
«saved»: сторінка не знає, чи браузер справді записав файл (`sad.md` §11, accepted debt).
Імена файлів «qr-code.svg» / «qr-code.png» на сторінці не показуються — їх задає `EXPORT_FILE_NAMES`
у ядрі.

**Пріоритет рядка (одне повідомлення за раз, чиста функція `statusMessage`, AC-09):**

1. Прев'ю не `current` → причина недоступності (за `kind`: `demo` → «Type some text first…»,
   `stale` / `none` → «Shorten the text…»).
2. Інакше останній результат `png-failed` / `png-timeout` → пояснення про невдалий PNG.
3. Інакше останній результат `svg-sent` / `png-sent` → підтвердження.
4. Інакше → порожньо.

Результат скидається зміною `preview` чи `style` **після** його появи або новим натисканням. Зміна
вмісту, що сталася під час підготовки, результату не скидає: якщо прев'ю лишилося `current`, рядок
показує результат (`sad.md` §6 Flags, тлумачення AC-09 у гонці).

**Поведінка й доступність (для всіх станів, `sad.md` §8):**

- Кнопки — нативні `<button type="button">`. Недоступна кнопка — `aria-disabled="true"`, **не**
  атрибут `disabled`: вона лишається в порядку Tab, отримує фокус, а обробник натискання нічого не
  робить (ні файлу, ні озвучення). Так у `default`, `empty`, `validation · too-long` і
  `loading · preparing`.
- Обидві кнопки мають `aria-describedby` → id рядка стану, тож причину зчитувач читає разом із
  назвою, щойно кнопка отримує фокус (AC-08).
- Рядок стану — видимий елемент **без** `aria-live`: поява причини не озвучується (причину
  «задовгий» уже озвучує слот ContentInput, тож дубля немає).
- Результат дії озвучує окремий візуально прихований елемент `aria-live="polite"`
  `aria-atomic="true"`: перед новим повідомленням він очищується, тож повтор того самого тексту
  («SVG download started.» удруге) теж озвучується, рівно один раз (`sad.md` §6 Flags). Озвучуються
  лише `success` і `error · png-failed`; причини й натискання недоступної кнопки — ні.
- Текст з'являється в live-регіоні через 50 мс після результату. Результат, що прийшов раніше ніж
  за 50 мс після попереднього, **замінює** ще не озвучений текст: озвучується лише новіший, а файл
  попереднього однаково збережено. Людині дві дії так швидко майже недосяжні; правило закріплює
  компонентний тест у `DownloadActions.test.tsx` (review-2026-12-07, R2-1).
- Фокус не переміщується в жодному стані: після натискання, під час підготовки PNG і після неї він
  лишається на натиснутій кнопці (AC-08).
- Кільце фокуса — глобальне (Focus ring), однакове для доступної й недоступної кнопки.
- Попередження про читабельність (крок 7) ніколи не робить кнопки недоступними (бриф §6).

**Вигляд (лише токени з `src/shared/styles/tokens.css`, нових токенів немає):**

- Доступна кнопка: фон `--color-accent`, текст `--color-text-on-accent`, `--font-size-md`,
  `--font-weight-medium`, відступи `--space-3` по вертикалі й `--space-4` по горизонталі (висота
  ≈ 48 px — достатня ціль для дотику), радіус `--radius-pill`, рамка 1px solid transparent.
  Hover — фон `--color-accent-strong`.
- Недоступна кнопка (`aria-disabled="true"`): фон `--color-surface-muted`, текст
  `--color-text-muted` (≥ 4.5:1 на цьому фоні), рамка 1px solid `--color-border`,
  `cursor: not-allowed`, без hover-ефекту. Розмір той самий, що в доступної (рамка є в обох станах).
- Рядок стану: `--font-size-sm`, `--line-height-base`, відступи `--space-2`, радіус `--radius-sm`,
  `min-height: calc(2 * var(--line-height-base) * var(--font-size-sm) + 2 * var(--space-2))`
  (зарезервовано два рядки, як у слоті ContentInput):
  - порожній — без фону;
  - причина — текст `--color-text-muted`, без фону (це не помилка);
  - пояснення про невдалий PNG — фон `--color-error-bg`, текст `--color-error-text` (канон §Errors);
  - підтвердження — текст `--color-text`, без фону.
- Live-регіон: візуально прихований (позиція absolute, 1×1 px, `clip`/`clip-path`, `overflow: hidden`),
  не займає місця в розкладці.

**Розкладка (canon §Platform posture, mobile-first):**

- DownloadActions стоїть у тій самій колонці, що й прев'ю, одразу під ним (проміжок `--space-4`):
  обгортка `.preview` в `App.module.css` стає вертикальною колонкою з прев'ю зверху й діями знизу.
- `< 48rem` (телефон): одна колонка: Page title → ContentInput → QrPreview → DownloadActions.
  Блок дій `width: min(100%, var(--preview-size-lg))` по центру; дві кнопки в ряд (`grid`, дві рівні
  колонки, проміжок `--space-3`); рядок стану під ними на всю ширину блоку (відступ `--space-2`).
  Коли з'являться налаштування стилю (кроки 4–6), вони стануть між прев'ю й діями (канон).
- `≥ 48rem` (планшет і десктоп): права колонка шириною `--preview-size-lg`; прев'ю й DownloadActions
  sticky разом (вся колонка `.preview`), кнопки на всю ширину колонки, дві в ряд.
- Стабільність (CLS = 0, spec §6): кнопки завжди на своїх місцях і одного розміру в усіх станах,
  рядок має зарезервовану висоту; зміна стану змінює лише кольори й текст.

#### W1 — `default` / `empty`, телефон (< 48rem)

```text
+-------------------------------------+
| QR Code Generator                   |  Page title (h1)
|                                     |
| Text or link                        |  ContentInput
| +---------------------------------+ |
| | Type or paste text or a link…   | |
| |                                 | |
| +---------------------------------+ |
|                                     |  слот ContentInput: порожній
|      +-------------------------+    |
|      | ▒▒ ▒  ▒▒▒ ▒ ▒▒  ▒▒▒  ▒ |    |  QrPreview kind=demo
|      |#########################|    |
|      |#       Example         #|    |
|      |#########################|    |
|      | ▒▒▒ ▒  ▒ ▒▒▒  ▒  ▒▒  ▒ |    |
|      +-------------------------+    |
|                                     |  ↕ --space-4
|  .--------------. .--------------.  |  DownloadActions
|  : Download SVG : : Download PNG :  |  aria-disabled="true": --color-surface-
|  '--------------' '--------------'  |  muted, текст --color-text-muted, у Tab
|  Type some text first to download   |  рядок: причина, --color-text-muted,
|  your code.                         |  висота на 2 рядки зарезервована
+-------------------------------------+
   (live-регіон прихований, мовчить)
```

#### W2 — `ready`, планшет і десктоп (≥ 48rem)

```text
+------------------------------------------------------------------------+
| QR Code Generator                                                      |
|                                                                        |
| Text or link                          +---------------------------+   |
| +----------------------------------+  | ██ █  ███ █ ██  ███  ██ |   |
| | https://example.dev/portfolio    |  | █ ███ █  ██ ███ █ █  ██ |   |
| |                                  |  | ██  █ ███  █ ██ ███  ██ |   |
| |                                  |  | ███ █  █ ███  █  ██  ██ |   |
| |                                  |  | █ ██ ███ █  ██ █ ███ ██ |   |
| +----------------------------------+  +---------------------------+   |
|  (слот ContentInput, порожній)         QrPreview kind=current          |
|                                       (==========) (==========)       |
|                                       (Download SVG) (Download PNG)   |
|                                       (==========) (==========)       |
|                                        рядок стану: порожній,         |
|                                        висота зарезервована           |
|  ліва колонка                          права колонка, 20rem, sticky   |
+------------------------------------------------------------------------+
   кнопки доступні: --color-accent, --radius-pill
```

#### W3 — `loading · preparing` (фрагмент блоку дій; розкладка як у W1 / W2)

```text
  .-----------------. [.-----------------.]
  :  Download SVG   : [:  Download PNG   :]   обидві aria-disabled="true",
  '-----------------' ['-----------------']   вигляд недоступної кнопки;
                         ^ фокус лишається     [ ] — кільце фокуса
  (рядок порожній: попередній результат        (Focus ring)
   прибрано новим натисканням)
   — або причина, якщо прев'ю під час підготовки стало demo / stale / none
```

#### W4 — `success` і `error · png-failed` (фрагмент блоку дій)

```text
  success (SVG):
  (==============) (==============)
  ( Download SVG ) ( Download PNG )      обидві доступні, фокус на натиснутій
  (==============) (==============)
  SVG download started.                  --color-text, без фону;
                                         live-регіон: «SVG download started.» ×1

  success (PNG): той самий вигляд, текст «PNG download started.»

  error · png-failed:
  (==============) [(==============)]
  ( Download SVG ) [( Download PNG )]    обидві доступні, фокус на PNG
  (==============) [(==============)]
  +--------------------------------------+
  | Couldn't create the PNG. Try again   |   --color-error-bg /
  | or download the SVG.                 |   --color-error-text, --radius-sm;
  +--------------------------------------+   live-регіон: той самий текст ×1
```

#### W5 — `validation · too-long`, телефон (десктоп — та сама сітка, що W2)

```text
+-------------------------------------+
| QR Code Generator                   |
|                                     |
| Text or link                        |
| +---------------------------------+ |
| | Lorem ipsum dolor sit amet, co… | |  aria-invalid="true"
| | …nsectetur adipiscing elit, se… | |
| +---------------------------------+ |
| +---------------------------------+ |
| | Text is too long for a QR code. | |  слот ContentInput (озвучує сам)
| | Shorten it to update the code.  | |
| +---------------------------------+ |
|      +-------------------------+    |
|      | ▒▒ ▒  ▒▒▒ ▒ ▒▒  ▒▒▒  ▒ |    |  QrPreview kind=stale
|      |#########################|    |  (або kind=none — «No code»)
|      |#       Outdated        #|    |
|      |#########################|    |
|      +-------------------------+    |
|                                     |
|  .--------------. .--------------.  |  aria-disabled="true"
|  : Download SVG : : Download PNG :  |
|  '--------------' '--------------'  |
|  Shorten the text to download your  |  рядок: причина, --color-text-muted,
|  code.                              |  не озвучується (без aria-live)
+-------------------------------------+
```

**Переходи між станами** (з `ux-flows.md` і `sad.md` §6):

| From | Event | To |
|---|---|---|
| `default` / `empty` | вводить вміст, що вміщується | `ready` |
| `default` / `empty` | вставляє задовгий вміст | `validation · too-long` |
| `default` / `empty` / `validation · too-long` | натискає будь-яку кнопку (миша, дотик, Enter, пробіл) | той самий стан: файлу немає, нічого не озвучується |
| `validation · too-long` | скорочує текст, і він вміщується | `ready` |
| `validation · too-long` | стирає весь вміст | `empty` |
| `ready` / `success` / `error · png-failed` | стирає весь вміст | `empty` |
| `ready` / `success` / `error · png-failed` | робить текст задовгим | `validation · too-long` |
| `success` / `error · png-failed` | змінює вміст чи стиль, код лишається актуальним | `ready` |
| `ready` / `success` / `error · png-failed` | натискає «Download SVG» | `success` (SVG, новий файл, одне озвучення) |
| `ready` / `success` / `error · png-failed` | натискає «Download PNG» | `loading · preparing` |
| `loading · preparing` | натискає будь-яку кнопку | той самий стан: другого файлу немає, нічого не озвучується |
| `loading · preparing` | змінює вміст (знімок не змінюється) | той самий стан; рядок показує причину, якщо прев'ю стало неактуальним |
| `loading · preparing` | PNG готовий за 5 с, прев'ю `current` | `success` (PNG) |
| `loading · preparing` | `png-failed` або минуло 5 с, прев'ю `current` | `error · png-failed` |
| `loading · preparing` | будь-який результат, прев'ю стало `demo` / `stale` / `none` | `empty` / `validation · too-long` (рядок — причина; live-регіон однаково озвучує результат один раз) |
| `error · png-failed` | запізніле зображення готове після 5 с | той самий стан: зображення відкидається |
| будь-який | перезавантаження / «Назад/Вперед» / інший пристрій | `default` |

## New components

| Component | Why no existing primitive fits | Registered in design-system |
|---|---|---|
| DownloadActions (`src/features/download-qr/`) | В інвентарі немає жодної кнопки чи блоку дій (`src/shared/ui/` порожня); потрібні дві кнопки з `aria-disabled` замість `disabled`, рядок стану з пріоритетом повідомлень і зарезервованою висотою та прихований live-регіон з одноразовим озвученням (`sad.md` §5, §8). Кнопка лишається локальною у фічі, бо іншим фічам поки не потрібна; у `src/shared/ui` переїде, коли знадобиться другій фічі (кроки 4–6, ADR-0003 проєкту). Під час реєстрації `implement` також оновлює канон §Interaction & writing conventions (Empty states, Loading): `aria-disabled` у порядку Tab + рядок під кнопками замість `disabled` (spec §8 OQ3, `sad.md` §11 R5). | yes |
