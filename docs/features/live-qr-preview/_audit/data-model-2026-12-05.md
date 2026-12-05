# Audit — data-model — live-qr-preview — 2026-12-05

**Розмір і маршрут:** M + standard (з `.size` / `.route`).
**Режим:** greenfield, без змін схеми.

## Staged migrations

Немає. Під `docs/features/live-qr-preview/migrations/` нічого не створено, у живу теку
`migrations/` теж нічого не записано (її в репо немає). `implement` нічого не просуватиме.

## Convention source

| Джерело | Що каже |
|---|---|
| `docs/architecture-map.md` §Conventions | Persistence: немає; Migrations: не застосовується (`migration_tool: ""`) |
| `sad.md` §2, §4, §5 | Стан у пам'яті сторінки (`useReducer` у `App`), сховища немає |
| `sad.md` §6 | Жодного persist-кроку, `<data-store>` немає |
| `sad.md` §8 | ID strategy: N/A; приватність забороняє будь-яке збереження в браузері |
| Репо | Теки `migrations/` і файлів схеми немає |

**Promote-time hint:** не застосовується, бо інструменту міграцій і нумерації немає.
**Розбіжності між архітектурою й репо:** немає.

## Drift detection

Не застосовується: доменного шару зі збереженими сутностями немає, DDL немає. Порівнювати
`field ↔ column` нема з чим. `_drift/` не створено.

## Breaking-change decompositions

Немає.

## Self-check (4 обов'язкові)

| Перевірка | Результат |
|---|---|
| Іменування за конвенцією репо | N/A: таблиць і колонок немає |
| Оборотність `.down` | N/A: міграцій немає |
| Індекси на FK | N/A: FK немає |
| Дотримання конвенцій | PASS: `data-model.md` фіксує конвенцію «без сховища» з архітектури й нічого не нав'язує |

## TBD

Немає.

## Next stage

`api live-qr-preview`. Fast lane для `api` теж застосовний: змін контракту немає (endpoint,
подій, CLI немає, публічних сигнатур поза репо немає), а `sad.md` §4 прямо виключає поверхню
`library-sdk`, бо функції `src/core` внутрішні.
