---
status: N/A
owner: "Fedichkin Denis"
updated_at: "2026-12-05"
feature_size: "M"
---

# API sync report — live-qr-preview

**Skipped — no external interface.** `sad.md` frontmatter `target_surfaces: [web-frontend]`:
UI-поверхня споживає контракт, а не створює його, а бекенду, подій, CLI чи публічного SDK у фічі
немає. Тому `openapi.yaml`, `events.md`, `cli.md` і `public-api.md` не створюються.

Підстави:

- Сервера немає: статичний SPA на GitHub Pages (`docs/adr/0001-stack-react-typescript-vite.md`,
  `docs/adr/0004-ci-github-actions-deploy-github-pages.md`).
- Вміст не залишає браузер (AC-10, spec §6.1); мережевий вихід заборонено CSP
  (`adr/0008-enforce-no-egress-csp-meta-in-production-build.md`).
- Змін схеми немає (`data-model.md`); жоден потік `sad.md` §6 не має учасника `<service>`,
  `<message-bus>` чи `<external-system>`.
- `src/core` — внутрішній модуль за правилом залежностей ADR-0003, а не публічна бібліотека;
  його сигнатури фіксують ADR-0001…0008 цієї фічі та `sad.md` §5.

## Drift checklist

| Check | Result |
|---|---|
| endpoint ↔ model | N/A — немає ендпоінтів |
| error-code ↔ repo | N/A — помилки ядра йдуть як `Result<T, CoreError>` (`src/core/result.ts`), не як HTTP-відповіді |
| validation ↔ constraint | N/A |
| contract ↔ sequence | N/A — у §6 немає зовнішніх учасників |
| back-feed (AC → operation) | N/A — AC покриваються станами UI; їх деталізує `screens` |
