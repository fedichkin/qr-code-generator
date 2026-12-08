---
status: N/A
owner: "Fedichkin Denis"
updated_at: "2026-12-08"
feature_size: "S"
---

# API sync report — qr-colors

**Пропущено: зовнішнього інтерфейсу немає.** У frontmatter `sad.md` стоїть `target_surfaces: [web-frontend]`.
UI-поверхня споживає контракт, а не створює його. Бекенду, подій, CLI чи публічного SDK у фічі
немає, тому `openapi.yaml`, `events.md`, `cli.md` і `public-api.md` не створюються.

Підстави:

- Сервера немає: це статичний SPA на GitHub Pages (`docs/adr/0001-stack-react-typescript-vite.md`,
  `docs/adr/0004-ci-github-actions-deploy-github-pages.md`).
- Кольори ніде не зберігаються й не передаються: ні в адресі сторінки, ні в сховищі браузера, а зміна
  кольору не звертається до мережі (AC-11, spec §6 «0 мережевих запитів під час зміни кольорів»,
  spec §6.1). Production-CSP (ADR-0008 кроку 2) не змінюється.
- Схема не змінюється: `data-model.md` відсутній, і це легальний пропуск. `sad.md` §5 не додає
  сутностей — `StyleSettings` уже має всі поля (ADR-0007 кроку 2), staged `migrations/` немає.
- Учасники потоків `sad.md` §6 працюють у браузері. `<service>` — це ядро QR (`src/core/colors`,
  `renderSvg`), а `<external-system>` — системні частини браузера: системний вибір кольору, менеджер
  завантажень, зчитувач екрана, кеш «назад/вперед» (`sad.md` §6, примітка до Flow 4–7). Мережевого
  сервісу чи шини повідомлень серед них немає; `<input type="color">` дає лише DOM-події `input` /
  `change`.
- Модуль `src/core/colors` внутрішній за правилом залежностей ADR-0003 і не є публічною бібліотекою.
  Його сигнатури фіксують `adr/0001-add-colors-feature-with-pure-core-colors-module.md` і `sad.md`
  §5, §8.

## Drift checklist

| Check | Result |
|---|---|
| endpoint ↔ model | N/A — ендпоінтів немає |
| error-code ↔ repo | N/A — помилки ядра `invalid-hex` і `same-colors` повертаються як `Result<T, CoreError>` (`src/core/result.ts`, `sad.md` §8), а не як HTTP-відповіді |
| validation ↔ constraint | N/A — перевірку формату й інваріант «кольори не однакові» фіксує `sad.md` §8 (`parseHexColor`, `applyColor`) |
| contract ↔ sequence | N/A — гілки `alt` у §6 (хибний формат, порожньо, same-colors, кеш «назад/вперед») стають станами UI, а не відповідями |
| back-feed (AC → operation) | N/A — AC-01…AC-11 покриваються станами UI, які деталізує `screens` |
