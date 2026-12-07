---
id: T4
title: "Додати браузерний адаптер `saveBlob` і `rasterizePng` з межею 5 с"
layer: "infra"
deps: []
blocks: ["T5"]
acs: ["AC-03", "AC-06"]
files_hint: ["src/features/download-qr/browserDownload.ts", "src/features/download-qr/browserDownload.test.ts"]
owner: "Fedichkin Denis"
estimate: "M"
context_budget: "M"
status: "done"
step: "COMMIT"
---

# T4 — Додати браузерний адаптер `saveBlob` і `rasterizePng` з межею 5 с

## Place in the sequence

- **Blocked by:** — · **Blocks:** T5 — Збудувати `DownloadActions`: кнопки, `aria-disabled`, рядок стану й завантаження SVG · **Wave:** 1 — DOM-адаптер без залежностей від нового ядра (отримує готовий SVG-рядок і сторону), паралельно з T1, T2, T3.
- **Lane:** own lane (у `src/features/download-qr/` торкається лише `browserDownload.*`).

## Why (user story)

> **As a** відвідувач
> **I want** щоб ні ім'я файлу, ні історія завантажень браузера, ні мережа не розкривали мій вміст
> **So that** я спокійно кодую приватні посилання
>
> — `spec.md §4, US-04, verbatim` · full text: [spec.md](../spec.md)

Задача — єдине місце, де файл виходить зі сторінки: blob-адреса без вмісту, фіксоване ім'я, жодної мережі, а збій чи затримка PNG стають `Result`, а не винятком.

## Inlined context

> **Chosen:** варіант 1, blob-адреса + посилання з `download`. … Адреса в історії містить лише походження сторінки й випадковий ідентифікатор (AC-06 за побудовою), мережевих запитів немає, а ім'я файлу задає сторінка.
>
> Деталі реалізації:
> - `saveBlob(blob, fileName)` у `src/features/download-qr/browserDownload.ts`: створює посилання, додає його в DOM, натискає й видаляє; blob-адресу звільняє на коротку паузу після натискання (тривалість обирає `tasks`, з огляду на iOS Safari).
> - SVG-файл — `Blob` типу `image/svg+xml`, PNG — `Blob` з `canvas.toBlob(…, 'image/png')`.
>
> — `adr/0001-hand-files-to-browser-via-blob-url-and-download-link.md §Decision outcome, ADR-0001, abridged` · full text: [ADR-0001](../adr/0001-hand-files-to-browser-via-blob-url-and-download-link.md)

**Рішення цієї розбивки (sad §8 «Звільнення ресурсів» доручає його `tasks`):** blob-адреса звільняється через **40 с** після натискання — з запасом для iOS Safari, що може відкрити файл у перегляді (sad §11 R3). Константа `REVOKE_DELAY_MS = 40_000` у `browserDownload.ts`.

> - PNG — растеризація цього SVG на canvas розміром `side × side` у масштабі 1:1 (`docs/adr/0002-qr-rendering-own-svg-renderer.md`).
>
> — `adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md §Decision outcome, ADR-0003, abridged` · full text: [ADR-0003](../adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md)

> | Error handling | Браузерний адаптер повертає `Promise<Result<Blob, PngError>>` з кодами `png-failed` (помилка зображення, `toBlob` повернув `null`, виняток canvas) і `png-timeout` (минуло 5 с); винятків для очікуваних збоїв немає. Англійський текст пояснення визначає фіча за кодом. … |
> | Content-Security-Policy | Без змін і без послаблень (ADR-0008 кроку 2). Растеризація читає зображення з `blob:` (дозволено `img-src`), завантаження йде через посилання, якого `connect-src` не стосується. … |
> | Приватність файлу | … Адреса джерела — лише `blob:`-адреса (ADR-0001). Жодних `localStorage`, змін адреси сторінки чи `console.*` з вмістом. |
>
> — `sad.md §8, Error handling / Content-Security-Policy / Приватність файлу, abridged` · full text: [sad.md](../sad.md)

> | R6. Safari позначає canvas як «забруднений» після малювання SVG-зображення, і `toBlob` кидає виняток безпеки | Low | Виняток мапиться на `png-failed` … |
>
> — `sad.md §11, R6, abridged` · full text: [sad.md](../sad.md)

> **Hard rules:** `core` functions do not throw for expected failures … They return `Result<T, CoreError>` from `src/core/result.ts` (`ok(...)` / `err({ code, message })`).
> PNG export uses canvas and is verified only in Playwright, not in jsdom.
>
> — `CLAUDE.md §Error handling, §Constraints, abridged` · full text: [CLAUDE.md](../../../../CLAUDE.md)

**Fallback:** insufficient or contradicted by the code → read the named file in full
([spec.md](../spec.md) · [sad.md](../sad.md) · [adr/](../adr/)) and follow it. Do not guess.

## Data delta

No DB changes.

## API contract

Internal — no API surface.

## Acceptance criteria

### AC-03 — error

> **Given** прев'ю показує актуальний код
> **When** відвідувач натискає «завантажити PNG», а браузер не може підготувати зображення (наприклад, бракує пам'яті) або не встигає підготувати його за 5 с від натискання
> **Then** поруч із кнопками з'являється пояснення, що PNG створити не вдалося і можна завантажити SVG; жодного порожнього чи пошкодженого файлу не зберігається, а поле й прев'ю не змінюються. Після цього обидві дії знову доступні, а зображення, підготоване вже після 5 с, відкидається й на збереження не передається
>
> — `spec.md §5, AC-03, verbatim` · full text: [spec.md](../spec.md)

### AC-06 — authorization

> **Given** відвідувач увів приватне посилання й завантажив обидва файли
> **When** інша людина переглядає історію завантажень браузера, теку завантажень чи властивості файлів
> **Then** вона бачить лише імена «qr-code.svg» і «qr-code.png» (з можливим суфіксом браузера для повторних файлів): записи в історії є, але ні ім'я, ні будь-яка показана адреса, з якої завантажено файл, ні метадані файлу не містять вмісту чи даних, з яких його можна відновити (крім самого зображення коду). Під час завантаження сторінка не звертається до мережі
>
> — `spec.md §5, AC-06, verbatim` · full text: [spec.md](../spec.md)

## Checklist

- [ ] `src/features/download-qr/browserDownload.ts`:
  - `saveBlob(blob: Blob, fileName: string): void` — `URL.createObjectURL(blob)`, `<a href={url} download={fileName}>` (без `target`, без `rel`), додати в `document.body`, `click()`, видалити; `setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)`.
  - `PngError = CoreError & { code: 'png-failed' | 'png-timeout' }`.
  - `rasterizePng(svg: string, side: number, deadlineMs = 5000): Promise<Result<Blob, PngError>>` — `Blob(svg, 'image/svg+xml')` → тимчасова blob-адреса → `new Image()`; на `load` — `<canvas width=side height=side>`, `drawImage(img, 0, 0, side, side)`, `toBlob(cb, 'image/png')`; `error` / `toBlob → null` / виняток (зокрема `SecurityError`) → `err({ code: 'png-failed' })`; таймер на `deadlineMs` → `err({ code: 'png-timeout' })`; хто перший — того результат, пізніший ігнорується; blob-адресу SVG звільнити в кожній гілці.
  - Повідомлення помилок (`message`) не містять вмісту чи SVG.
- [ ] `src/features/download-qr/browserDownload.test.ts` — те, що можна в jsdom (див. DoD); растеризацію перевіряють e2e T8/T9.

## Edge cases

| Case | Behaviour |
|---|---|
| `toBlob` віддав `null` | `err({ code: 'png-failed' })`, жодного виклику `saveBlob` (це робить компонент) |
| `drawImage` / `toBlob` кидає `SecurityError` (Safari, R6) | `err({ code: 'png-failed' })`, виняток не виходить назовні |
| зображення не завантажилось за `deadlineMs` | `err({ code: 'png-timeout' })` рівно в момент межі |
| `toBlob` віддав Blob уже після межі | проміс уже вирішено `png-timeout`; Blob відкидається, нічого не зберігається |
| два `saveBlob` поспіль | дві різні blob-адреси, кожна звільняється через 40 с; посилання не лишаються в DOM |
| мережа | жодного `fetch` / XHR; адреса — `blob:<origin>/<uuid>` |

## Definition of Done

- [ ] `src/features/download-qr/browserDownload.test.ts` проходить у jsdom: `saveBlob` створює `a[download="qr-code.svg"]` з `href` від `createObjectURL`, натискає його, прибирає з DOM і викликає `revokeObjectURL` лише після 40 с (fake timers); `rasterizePng` з `Image`, що ніколи не завантажується, вирішується `png-timeout` через 5 с (fake timers) і не кидає
- [ ] гілки `png-failed` і успіху позначені в тесті як покриті e2e (T8, T9), бо jsdom не має canvas
- [ ] every Hard Rule inlined above still holds
- [ ] lint + vet clean (`pnpm lint`, `pnpm typecheck`)
