---
status: N/A
owner: "Fedichkin Denis"
updated_at: "2026-12-16"
feature_size: "S"
---

# API sync report — readability-warning

**Пропущено: зовнішнього інтерфейсу немає.** У frontmatter `sad.md` стоїть `target_surfaces: [web-frontend]`.
UI-поверхня споживає контракт, а не створює його. Бекенду, подій, CLI чи публічного SDK у фічі
немає, тому `openapi.yaml`, `events.md`, `cli.md` і `public-api.md` не створюються.

Підстави:

- Сервера немає: це статичний SPA на GitHub Pages (`docs/adr/0001-stack-react-typescript-vite.md`,
  `docs/adr/0004-ci-github-actions-deploy-github-pages.md`).
- Попередження обчислюється на відкритій сторінці з уже застосованих кольорів. Ні кольори, ні факт
  попередження ніде не зберігаються й не передаються (AC-12, spec §6.1). Нового шляху даних за межі
  сторінки немає, production-CSP не змінюється.
- Схема не змінюється: `data-model.md` відсутній, і це легальний пропуск. `sad.md` §5 не додає
  сутностей: `assessReadability` читає наявні поля `StyleSettings`, а `settledStyle` у
  `EditorState` (`src/core/preview`) — це стан сторінки в пам'яті, а не збережена сутність. Staged
  `migrations/` немає.
- Учасники потоків `sad.md` §6 працюють у браузері. `service` — це чисте ядро (`src/core/readability`,
  `src/core/preview`), а `external-system` — середовище поза сторінкою: зчитувач екрана, браузер,
  камера телефона. `data-store` немає в жодному потоці (`sad.md` §6, вступ). Мережевого сервісу чи
  шини повідомлень серед них немає.
- Модуль `src/core/readability` внутрішній за правилом залежностей ADR-0003 і не є публічною
  бібліотекою. Його сигнатури (`relativeLuminance`, `contrastRatio`, `assessReadability`,
  `READABILITY_THRESHOLD`) і зміни контрактів `src/core/preview` та фічі `colors` фіксують
  `adr/0001-add-readability-warning-feature-with-pure-core-readability-module.md`,
  `adr/0003-announce-warning-from-settled-style-in-separate-live-region.md` і `sad.md` §5.

## Drift checklist

| Check | Result |
|---|---|
| endpoint ↔ model | N/A — ендпоінтів немає |
| error-code ↔ repo | N/A — нових `CoreError` немає. `assessReadability` повертає список причин, а не `Result`; попередження — окреме значення, а не помилка, і ніколи не блокує завантаження (CLAUDE.md «Error handling», AC-04). Помилки формату hex-коду лишаються помилками кроків 4 і 6 (AC-06) |
| validation ↔ constraint | N/A — правило читає лише кольори, що вже пройшли перевірку формату кроків 4 і 6 (spec §6.1). Поріг `READABILITY_THRESHOLD` і межу на неокругленому контрасті фіксує `sad.md` §8 «Правило й поріг» |
| contract ↔ sequence | N/A — гілки `alt` у §6 (незавершений hex-код, стани прев'ю, причини й бік, блокуючий інваріант, розкладка, кеш «назад/вперед») стають станами UI, а не відповідями |
| back-feed (AC → operation) | N/A — AC-01…AC-12 покриваються станами UI й правилом ядра; стани деталізує `screens` |
