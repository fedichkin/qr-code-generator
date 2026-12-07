---
status: Draft
owner: "Fedichkin Denis"
reviewers: ["Fedichkin Denis", "Tech Lead"]
updated_at: "2026-12-05"
feature_size: "M"
---

# Test plan — live-qr-preview

Прев'ю QR-коду перемальовується в тому ж кадрі, що й поле, і завжди перебуває в одному з чотирьох
станів (актуальний код, демо-код, застарілий код, «немає коду»). Актуальний код кодує рівно вміст
поля, а сам вміст не залишає браузер (spec §1, §5; `sad.md` §1).

> Джерела: `spec.md` §5 (AC-01…AC-11), §6, §6.1; `sad.md` §6 (Flow 1–7), §10 (QG-1, QG-2, QG-3,
> QG-A), §11; `ux-flows.md` (e2e-шляхи через UI); `screens.md` (стани для компонентних тестів);
> `tasks.json` (T1–T14). Конкретні команди й інструменти визначає `implement` за тим, що вже є в репо.

## Levels

| Level | Scope | Strategy (generic — no tool names) |
|---|---|---|
| Unit | Чисте ядро `src/core`: адаптер `encodeContent` і межа 504/505 байт, `isBlankContent`, `renderSvg` (поле тиші), `editorReducer` і всі переходи `PreviewState`, декодування матриці зразків. | У пам'яті, без браузера. Бібліотека матриці `uqr` працює всередині процесу й не мокається: межа місткості прив'язана до справжньої бібліотеки (R6). |
| Integration | <!-- N/A: фіча не має власної зовнішньої залежності (сховища, кешу, черги) — `data-model.md`: змін схеми немає, стан лише в пам'яті сторінки; бібліотека матриці вже перевіряється без моків на рівні unit --> N/A | — |
| Contract | <!-- N/A: зовнішнього інтерфейсу немає (`contracts/api-sync-report.md`) --> N/A | — |
| E2E | Покривається рівнем E2E-through-UI: окремого API чи точки входу без UI немає. | — |
| Load | Вимір чутливості з NFR spec §6 / §6.1 (затримка введення, вставка 1 МБ) — див. «NFR validation (load)». | Інструмент вимірювання, що вже є в репо, або, наприклад, k6 чи Locust. |
| Component *(UI surface only)* | Фічі `content-input` і `qr-preview` та зібраний `App` у станах зі `screens.md` (`default`, `empty`, `success`, `error · stale`, `error · none`); атрибути поля, live-регіон, назви прев'ю, відсутність дій отримання коду, скидання на відновлення сторінки. | Рендер в імітації браузера, запити за роллю й підписом, перевірка видимої поведінки; без розкладки й пікселів. |
| Visual-regression *(web UI only)* | <!-- N/A: власник обрав не вводити еталонні знімки — CLS = 0 і нерозпізнаваність приглушеного коду перевіряє e2e-through-UI, а кроки 4–6 змінюватимуть вигляд --> N/A | — |
| E2E-through-UI *(UI surface only)* | Шляхи з `ux-flows.md` (Flow US-01…US-05) на production-збірці: переходи станів, декодування знімків прев'ю, CLS, приватність, автоматичний аудит доступності. | Справжній браузер проти локально запущеної production-збірки з CSP; кожен тест у новому контексті браузера. |

## AC coverage

| AC (spec.md §5) | Test name (intent-based) | Level | Expected outcome |
|---|---|---|---|
| AC-01 (happy) | `typing into the empty field yields a current code for exactly the field content` | unit | Редуктор переходить із `demo` у `current`, і закодований рядок дорівнює вмісту поля після кожного символу |
| AC-01 (happy) | `typing a link character by character shows a current code after every keystroke` | e2e-through-UI | Після кожного символу прев'ю має назву «QR code for your text», смуги «Example» немає, кнопки й перезавантаження немає |
| AC-02 (happy) | `paste, delete and mid-text edit each re-encode the new content` | unit | Кожна зміна вмісту з `current` дає `current` з кодом нового вмісту |
| AC-02 (happy) | `editing the content keeps the preview square the same size` | e2e-through-UI | Вставка, видалення й редагування середини оновлюють код, а розміри квадрата прев'ю не змінюються |
| AC-03 (happy) | `fresh page shows an empty field with a hint and a dimmed example code` | component | Поле порожнє з підказкою «Type or paste text or a link…»; прев'ю `demo`: приглушений код, смуга «Example», назва «Example QR code» |
| AC-03 (happy) | `dimmed example code cannot be decoded from a screenshot` | e2e-through-UI | Спроба програмно декодувати знімок прев'ю в стані демо-коду провалюється |
| AC-04 (happy) | `blank or whitespace-only content returns the preview to the example code` | unit | `''`, пробіли, переноси, таби й NBSP (набір `trim()`) дають `demo` без помилки; `'a '` дає `current` |
| AC-04 (happy) | `clearing the field brings back the example code without an error message` | e2e-through-UI | Після стирання вмісту прев'ю знову «Example QR code», а слот пояснення порожній |
| AC-05 (error) | `content one byte over capacity is rejected as too long` | unit | `encodeContent` на справжній бібліотеці кодує 504 байти UTF-8 (версія 17) і повертає помилку «задовгий» на 505 байтах (ADR-0009) |
| AC-05 (error) | `too-long content after a current code keeps that code as stale` | unit | Редуктор переходить із `current` у `stale`, а останнім кодом лишається попередній актуальний код |
| AC-05 (error) | `too-long state shows the explanation and an outdated band without truncating the text` | component | Слот під полем показує «Text is too long for a QR code. Shorten it to update the code.»; поле `aria-invalid`, текст повний; прев'ю має смугу «Outdated» і назву «Outdated QR code» |
| AC-05 (error) | `exceeding capacity in the browser shows a stale, undecodable code with no layout shift` | e2e-through-UI | Пояснення з'являється, CLS = 0, текст у полі не обрізаний, знімок застарілого коду не декодується |
| AC-05b (error) | `too-long content straight from the example code yields no code at all` | unit | Редуктор переходить із `demo` у `none`, і останнього коду в стані немає; `encodeContent` на 1 МБ повертає помилку «задовгий» без винятку |
| AC-05b (error) | `no-code state renders no QR graphic` | component | `QrPreview` у стані `none` показує «No code» з назвою «No QR code»; у DOM немає жодного SVG коду |
| AC-05b (error) | `pasting too-long text into the empty field shows no code and the explanation` | e2e-through-UI | Прев'ю «No QR code», під полем пояснення, текст у полі повний |
| AC-05b (error) | `pasting 1 MB of text keeps the page responsive` | e2e-through-UI | Пояснення з'являється ≤ 1 с після вставки, текст не обрізаний, вкладка відповідає на наступне введення |
| AC-06 (happy) | `shortening stale content re-encodes the new content, not the stored code` | unit | Редуктор переходить із `stale` у `current` з кодом нового вмісту, а пояснення (похідне від стану) зникає |
| AC-06 (happy) | `shortening outdated content in the browser restores a current code` | e2e-through-UI | Пояснення зникає, прев'ю «QR code for your text», знімок декодується саме в новий вміст |
| AC-06b (happy) | `shortening content from the no-code state yields a current code` | unit | Редуктор переходить із `none` у `current` з кодом нового вмісту |
| AC-06b (happy) | `shortening content after a no-code paste restores a current code in the browser` | e2e-through-UI | Пояснення зникає, «No code» змінюється актуальним кодом без позначки |
| AC-06c (edge) | `clearing the field forgets the last current code` | unit | Послідовність A → задовгий → '' → задовгий дає `none`, а не `stale(A)`; те саме для старту з `none` |
| AC-06c (edge) | `after clearing, a too-long paste shows no code instead of the old one` | e2e-through-UI | Після стирання — «Example QR code» без пояснення; наступна задовга вставка дає «No QR code» |
| AC-07 (invariant) | `a current preview always encodes exactly the field content` | unit | На довгих випадкових послідовностях подій після кожної: якщо стан `current`, код кодує рівно поточний вміст |
| AC-07 (invariant) | `preview state updates in the same render as the field` | component | Одразу після події введення, без очікувань і таймерів, назва й стан прев'ю відповідають новому вмісту |
| AC-07 (invariant) | `no frame names a code «current» unless it encodes exactly the field value` | e2e-through-UI | Під час швидкого введення (8 мс між клавішами) і вставки понад межу (505 байт) кожен кадр, де прев'ю названо «current», має SVG, рівний усталеному коду для значення поля в тому ж кадрі; задовгий і порожній вміст жодного кадру не названо «current». Декодування — окремо, в рядку AC-09 (e2e) |
| AC-08 (cross-context) | `the page offers no way to take a code in any preview state` | component | У кожному з чотирьох станів (`current`, `demo`, `stale`, `none`) на сторінці немає кнопок і посилань; єдиний інтерактивний елемент — поле. З кроку 3 (download-qr) перевірку звужено до прев'ю: на сторінці з'явилися кнопки завантаження, недоступні в неактуальних станах; див. `src/features/qr-preview/QrPreview.test.tsx` |
| AC-08 (cross-context) | `the built page has no download, copy or link actions in demo, stale and no-code states` | e2e-through-UI | На production-збірці в станах демо-коду, застарілого коду й «немає коду» кількість кнопок і посилань дорівнює нулю. З кроку 3 (download-qr) page-wide перевірку звужено до прев'ю; див. `e2e/a11y-layout.spec.ts` |
| AC-09 (invariant) | `AC-09: the current code for <sample> decodes back to exactly the field content` (`e2e/decode.spec.ts`) | e2e-through-UI (декодування потребує справжнього canvas — CLAUDE.md) | Шість зразків (латинське посилання, кирилиця, емодзі, «Привіт, світ 👋 » з кінцевим пробілом, 504 байти, багаторядковий текст з LF), введених у браузері, декодуються зі знімка прев'ю символ у символ і байт у байт. Без нормалізації «é» з комбінованим знаком — unit `qr.test.ts` (у `uqr` передаються сирі UTF-8 байти); поле тиші ≥ 4 модулі — unit `render.test.ts` |
| AC-09 (invariant) | `multiline field passes the raw value without trimming` | component | Enter додає перенос рядка й не надсилає форму; у колбек зміни приходить вміст разом із кінцевим пробілом і переносами |
| AC-09 (invariant) | `a screenshot of the current code decodes to the exact field content` | e2e-through-UI | Для кожного з п'яти зразків, введених у браузері, знімок прев'ю декодується в рівно той текст, що в полі |
| AC-10 (authorization) | `the field opts out of autofill and spell-checking` | component | Поле має вимкнені автозаповнення, перевірку правопису, автовиправлення й автокапіталізацію |
| AC-10 (authorization) | `restoring the page from the back-forward cache clears the content` | component | Після штучної події відновлення сторінки з кешу «Назад/Вперед» поле порожнє, а прев'ю показує демо-код |
| AC-10 (authorization) | `typed content never reaches the address, storage or network` | e2e-through-UI | На production-збірці після введення адреса сторінки та сама; локальне й сесійне сховища та cookies порожні; після завантаження немає жодного мережевого запиту; 0 порушень політики безпеки вмісту в консолі |
| AC-10 (authorization) | `reload and back-forward navigation show an empty field and the example code` | e2e-through-UI | Після перезавантаження, переходу й повернення «Назад/Вперед», а також у новому контексті браузера поле порожнє й прев'ю «Example QR code» |
| AC-11 (error) | `too-long explanation is announced politely once per appearance` | component | Слот з ввічливим live-регіоном існує завжди; текст з'являється при переході в «задовгий», не змінюється між клавішами, очищується при виході й з'являється знову при повторній появі |
| AC-11 (error) | `preview exposes a text name for each state without echoing the content` | component | Прев'ю — зображення з назвами «QR code for your text» / «Example QR code» / «Outdated QR code» / «No QR code»; назва не містить вмісту; саме прев'ю не є live-регіоном |
| AC-11 (error) | `all four preview states pass the automated accessibility audit` | e2e-through-UI | Автоматична перевірка доступності на чотирьох станах дає 0 порушень рівня serious/critical; у дереві доступності назва прев'ю відповідає стану |

## Edge cases / error paths

Кожен error/authorization AC (AC-05, AC-05b, AC-10, AC-11) має власні рядки в таблиці вище. Нижче —
межові випадки, які spec і ADR передбачають, але які не є окремими AC.

- Вміст рівно 504 байти UTF-8 → expected: актуальний код (unit, AC-05; зразок «максимальна довжина» в AC-09).
- Вміст 505 байт UTF-8 → expected: «задовгий» (unit, AC-05).
- Межа в байтах, а не в символах: кирилиця (2 байти) і емодзі (4 байти) біля межі → expected: «задовгий» спрацьовує за байтами UTF-8 (unit, AC-05).
- Лише пробільні символи: таб, NBSP, CRLF, змішані → expected: демо-код без помилки (unit, AC-04).
- Вміст із пробілом лише в кінці (`'a '`) → expected: актуальний код, пробіл закодований (unit, AC-04, AC-09).
- Unicode без нормалізації: «é» як `e` + комбінований знак → expected: дві кодові точки в декодованому результаті (unit, AC-09).
- Задовгий → задовгий (редагування без виходу зі стану) → expected: стан не змінюється, пояснення не з'являється повторно й не озвучується повторно (unit + component, AC-05, AC-11).
- Задовгий → стерти → задовгий → expected: «немає коду», останній код забутий (unit + e2e-through-UI, AC-06c).
- Вставка ≥ 1 МБ → expected: пояснення ≤ 1 с, текст не обрізаний, вкладка відповідає (e2e-through-UI, AC-05b; spec §6.1).
- Вміст, схожий на розмітку чи скрипт (`<script>…`, `<img onerror>`) → expected: кодується як текст, у DOM не з'являється жодного нового елемента, назва прев'ю не повторює вміст (component, AC-11; spec §6.1 — фокус security review).
- Відновлення сторінки з кешу «Назад/Вперед», якщо браузер без вікна цього кешу не відтворює → expected: компонентний тест зі штучною подією відновлення лишається обов'язковим запасним шляхом (component, AC-10; R7).

**Ручні перевірки перед `ship`** (не рядки покриття — рівня «ручний» у словнику немає): сканування
п'яти зразків камерами iOS і Android (AC-09, KPI spec §7, R1, R5); спроба камерою розпізнати демо-код
і застарілий код (AC-03, AC-05, R3); «Назад/Вперед» в iOS Safari (AC-10, R7); прохід зі зчитувачем
екрана (AC-11); ручний аудит продуктивності й доступності production-збірки (spec §6).

## Test data

- Seed strategy: фікстур бази даних немає (`data-model.md`). Тестові дані — константи поруч із тестами:
  п'ять зразків зі spec §6 (латинське посилання, «Привіт, світ 👋 » з кінцевим пробілом, емодзі,
  багаторядковий текст із LF, рядок рівно 504 байти UTF-8), рядок 505 байт, рядки з пробільних
  символів, рядок ≈ 1 МБ (генерується в тесті, не зберігається в репо), `DEFAULT_STYLE` з `src/core/style`
  і фабрика станів `EditorState` для кожного `PreviewState.kind`. Зразки ядра й e2e спільні, щоб
  обидва рівні перевіряли ті самі входи.
- Integration dependency: власної зовнішньої залежності немає (рівень Integration — N/A). Бібліотека
  матриці не мокається в жодному тесті ядра. E2E працює проти справжньої production-збірки з CSP,
  яку запускають локально на час набору.
- Cleanup boundary: per-test. Unit і component — чисті функції та свіжий рендер на кожен тест, без
  спільного стану. E2E-through-UI — новий контекст браузера на кожен тест (порожні сховища, cookies,
  кеш «Назад/Вперед»), тож тести приватності (AC-10) не бачать слідів попередніх тестів.

## NFR validation (load)

Інструмент — засіб вимірювання, що вже є в репо (браузер e2e зі сповільненням CPU), або, наприклад,
k6 чи Locust. Серверного навантаження немає, тож усі сценарії — вимір у браузері на production-збірці.

- NFR: затримка від події введення до наступного відмальованого кадру з новим станом прев'ю, p95 ≤ 100 мс
  (spec §6, QG-2, R2) → scenario: CPU сповільнений у 4×, 50 натискань на кожен із трьох розмірів вмісту
  окремо (≈ 20 символів, ≈ 500 символів, вміст за крок до межі 504 байти); assert p95 затримки ≤ 100 мс
  для кожного розміру. Перевищення біля межі — тригер перегляду ADR-0003.
- NFR: вставка ≥ 1 МБ (spec §6.1) → scenario: одна вставка 1 МБ у порожнє поле й одна після актуального
  коду, CPU сповільнений у 4×; assert пояснення «задовгий» з'являється ≤ 1 с, текст у полі не обрізаний,
  наступне натискання обробляється.
- NFR: стабільність розкладки (spec §6) → scenario: ввести 500 латинських символів, що вміщуються; окремо
  викликати появу й зникнення пояснення «задовгий»; assert сумарний CLS = 0 за кожен сценарій.
- NFR: початкове завантаження JS ≤ 120 kB gzip (spec §6) → scenario: production-збірка на кожному
  прогоні етапу build; assert сумарний gzip-розмір початкових JS-файлів ≤ 120 kB (T8).
- NFR: Performance ≥ 90, Accessibility ≥ 95 (mobile, spec §6) → ручний аудит production-збірки перед
  `ship`; в автоматичні набори не входить.

## CI placement

Порада, а не конфігурація пайплайну: порядок етапів CI вже заданий у `.github/workflows/ci.yml`.

- On every PR: unit і component (етап `test`), перевірка бюджету JS (етап `build`).
- On every PR, етап e2e: e2e-through-UI (переходи станів, декодування знімків, приватність, аудит
  доступності, CLS). Набір невеликий (одна сторінка), тож лишається на кожному PR, а не за розкладом.
- On every PR, етап e2e, окремий тег: виміри затримки p95 і вставки 1 МБ. Вони найчутливіші до
  навантаження раннера; якщо стануть нестабільними, перенести їх у pre-release перед `ship`, а не
  послаблювати поріг.
- Pre-release (перед `ship`, вручну): сканування камерами, iOS Safari «Назад/Вперед», зчитувач екрана,
  аудит продуктивності й доступності.
