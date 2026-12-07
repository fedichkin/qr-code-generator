---
status: N/A
owner: "Fedichkin Denis"
updated_at: "2026-12-07"
feature_size: "S"
---

# API sync report — download-qr

**Пропущено: зовнішнього інтерфейсу немає.** У frontmatter `sad.md` стоїть `target_surfaces: [web-frontend]`.
UI-поверхня споживає контракт, а не створює його. Бекенду, подій, CLI чи публічного SDK у фічі
немає, тому `openapi.yaml`, `events.md`, `cli.md` і `public-api.md` не створюються.

Підстави:

- Сервера немає: це статичний SPA на GitHub Pages (`docs/adr/0001-stack-react-typescript-vite.md`,
  `docs/adr/0004-ci-github-actions-deploy-github-pages.md`).
- Файл створюється лише на пристрої відвідувача (AC-06, spec §6.1). Браузер отримує його через
  blob-адресу й посилання з `download` без жодного мережевого запиту
  (`adr/0001-hand-files-to-browser-via-blob-url-and-download-link.md`). Production-CSP
  (ADR-0008 кроку 2) не змінюється.
- Схема не змінюється: `data-model.md` відсутній, і це легальний пропуск. `sad.md` §5 не додає
  сутностей, staged `migrations/` немає.
- Учасники потоків `sad.md` §6 працюють у браузері. `<service>` — це ядро QR, а
  `<external-system>` — менеджер завантажень браузера (`sad.md` §6, примітка до Flow 3–6).
  Мережевого сервісу чи шини повідомлень серед них немає.
- Модуль експорту в `src/core` внутрішній за правилом залежностей ADR-0003 і не є публічною
  бібліотекою. Його сигнатури фіксують `adr/0002-add-download-qr-feature-with-pure-core-export-module.md`,
  `adr/0003-size-exports-to-smallest-integer-scale-side-of-at-least-1024-px.md` і `sad.md` §5.

## Drift checklist

| Check | Result |
|---|---|
| endpoint ↔ model | N/A — ендпоінтів немає |
| error-code ↔ repo | N/A — помилки ядра повертаються як `Result<T, CoreError>` (`src/core/result.ts`), а не як HTTP-відповіді |
| validation ↔ constraint | N/A |
| contract ↔ sequence | N/A — гілки `alt` у §6 (невдалий PNG, тайм-аут 5 с, неактуальний код) стають станами UI, а не відповідями |
| back-feed (AC → operation) | N/A — AC-01…AC-09 покриваються станами UI, які деталізує `screens` |
