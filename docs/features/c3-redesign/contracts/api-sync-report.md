---
status: N/A
owner: "Fedichkin Denis"
updated_at: "2026-12-30"
feature_size: "M"
---

# API sync report — c3-redesign

**Пропущено: зовнішнього інтерфейсу немає.** У frontmatter `sad.md` стоїть `target_surfaces: [web-frontend]`.
UI-поверхня споживає контракт, а не створює його. Бекенду, подій, CLI чи публічного SDK у фічі
немає, тому `openapi.yaml`, `events.md`, `cli.md` і `public-api.md` не створюються.

Підстави:

- Сервера немає: це статичний SPA на GitHub Pages (`docs/adr/0001-stack-react-typescript-vite.md`,
  `docs/adr/0004-ci-github-actions-deploy-github-pages.md`). Крок 8 змінює вигляд і розкладку
  наявної сторінки, одиниця деплою та сама (`sad.md` §7).
- Нові мережеві запити — лише статичні файли шрифтів із того самого сайту, без вмісту відвідувача
  (`sad.md` §6 Flow 3 і Flow 9, `adr/0003-self-host-c3-variable-fonts-via-vite-with-latin-preload.md`).
  Це ресурси збірки, а не ендпоінти. Політика безпеки сторінки не змінюється (spec §6.1).
- Схема не змінюється: `data-model.md` відсутній, і це легальний пропуск (`sad.md` §6 Flags).
  `sad.md` §5 не додає сутностей, staged `migrations/` немає. Вміст, стиль і стан акордеонів живуть
  лише в пам'яті сторінки (AC-14).
- Учасники потоків `sad.md` §6 працюють у браузері, крім статичного хостингу. `service` — це чисте
  ядро `src/core`, а `external-system` — хостинг, менеджер завантажень або зчитувач екрана.
  Async-потоків, черг і webhook немає, тож ключ ідемпотентності не потрібен.
- Ядро `src/core` не змінюється й не публікується. Нові внутрішні сигнатури (`PreviewBar`,
  `useDownloadController`, `BarPngAction`, `WarningSummary`, `Accordion`, `holdScrollAnchor`,
  `Button`, `Icon`) — не публічний API. Їх фіксують `sad.md` §5,
  `adr/0002-place-warning-below-download-actions-and-hold-scroll-anchor.md`,
  `adr/0005-add-preview-bar-feature-as-slot-shell-composed-in-app.md`,
  `adr/0006-share-one-download-controller-between-card-and-preview-bar.md` і
  `adr/0007-keep-collapsed-accordion-panels-mounted-under-native-button-headers.md`.

## Drift checklist

| Check | Result |
|---|---|
| endpoint ↔ model | N/A — ендпоінтів немає |
| error-code ↔ repo | N/A — нових `CoreError` немає. Помилки формату hex-коду, блокуючих інваріантів і завеликих даних лишаються помилками попередніх кроків і повертаються як `Result<T, CoreError>` (`src/core/result.ts`, `sad.md` §8 «Error handling») |
| validation ↔ constraint | N/A — нових правил перевірки введення немає, ядро без змін (`sad.md` §5) |
| contract ↔ sequence | N/A — гілки `alt` у §6 (розкладка, хибний формат, блокуючий інваріант, причини попередження, недоступна дія, невдалий PNG, кеш «назад/вперед») стають станами UI, а не відповідями |
| back-feed (AC → operation) | N/A — операцій немає. Прогалин у джерелах не знайдено: кожен AC-01…AC-14 має потік або гілку в `sad.md` §6 «Coverage». Стани UI деталізує `screens` |
