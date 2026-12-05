---
status: Draft
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-05"
feature_size: "M"
---

# Data model — live-qr-preview

Фіча нічого не зберігає, тому змін схеми немає й staged-міграцій нуль. Це законний результат
стадії, а не пропуск.

- Бази даних у проєкті немає: `docs/architecture-map.md` §Conventions — «Persistence / DB access:
  немає», «Migrations: не застосовується (`migration_tool: ""`)»; живої теки `migrations/` немає.
- Стан живе лише в пам'яті сторінки (`useReducer` у `src/app/App.tsx`): `sad.md` §2, §4, §5.
- Жоден потік `sad.md` §6 не має persist-кроку чи учасника `<data-store>` (§6, «Позначки для
  наступних стадій»).
- AC-10 і spec §6.1 прямо забороняють збереження: жодних `localStorage`, `sessionStorage`,
  IndexedDB, cookies чи змін адреси (`sad.md` §8, «Приватність»).

## ER diagram

<!-- N/A — сутностей, що зберігаються, немає; ER-діаграми немає. -->

Сутностей, що зберігаються, немає. Структури в пам'яті, які вводить фіча, визначають ADR і
`sad.md` §5, а не схема:

| Структура (в пам'яті) | Модуль | Де визначено |
|---|---|---|
| `EditorState` / `PreviewState` (`demo` \| `current` \| `stale` \| `none`) | `src/core/preview` | [ADR-0005](./adr/0005-model-preview-states-as-pure-core-reducer.md) |
| `StyleSettings`, `HexColor`, `DEFAULT_STYLE` | `src/core/style` | [ADR-0007](./adr/0007-keep-style-settings-as-flat-typed-record.md) |
| `QrCode` (матриця + типи модулів від `uqr`) | `src/core/qr` | [ADR-0001](./adr/0001-use-uqr-behind-matrix-adapter.md), [ADR-0002](./adr/0002-encode-utf8-bytes-ecc-m-up-to-version-40.md), [ADR-0009](./adr/0009-cap-qr-version-at-17-for-phone-preview.md) |

Ці типи не серіалізуються й не переживають перезавантаження сторінки.

## Entities

<!-- N/A — таблиць немає. -->

## Indexes

<!-- N/A — запитів до сховища немає: жодна нотатка writes/reads у sad.md §6 не дає кандидата в індекс. -->

| Index | Columns | Query it serves |
|---|---|---|
| — | — | — |

## Test fixtures

Фікстур бази даних немає. Тестові дані для ядра й компонентів (рядки вмісту, `DEFAULT_STYLE`,
стани редуктора) визначають `plan-tests` і `tasks`. Це вхідні значення юніт-тестів у формі,
яку вже використовує репо (`*.test.ts(x)` поруч із кодом), а не seed-дані.
