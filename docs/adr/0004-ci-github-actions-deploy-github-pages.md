---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-04"
feature_size: ""
ticket: ""
---

# 0004 — Перевіряти в GitHub Actions і публікувати на GitHub Pages

- **Status:** Accepted
- **Date:** 2026-12-04
- **Deciders:** Fedichkin Denis (owner), Claude (survey, greenfield foundation)

## Context

Бриф (§2) називає CI мірилом якості інженерії, а §5 — статичний хостинг без сервера. Збірка Vite дає статичну папку `dist/` (ADR-0001), тож потрібні один конвеєр перевірок і місце публікації.

## Decision drivers

- CI з typecheck, лінтом, тестами (юніт, компонентні, e2e) і збіркою на кожен push/PR (бриф §2).
- Статичний хостинг без сервера (бриф §5).
- Мінімум сторонніх акаунтів, усе в репозиторії (портфоліо, навчання).

## Considered options

1. **GitHub Actions + GitHub Pages** — один workflow для перевірок і деплою на Pages з `main`.
2. **GitHub Actions + Cloudflare Pages / Netlify** — CI в Actions, деплой і PR-прев'ю робить сторонній сервіс.

## Decision outcome

**Chosen:** GitHub Actions + GitHub Pages. Усе живе в одному місці без сторонніх акаунтів, і конфігурація повністю версіонується в `.github/workflows/ci.yml`.

## Consequences

**Positive**
- Безкоштовно, без сторонніх сервісів; посилання для портфоліо — `<user>.github.io/qr-code-generator`.
- Конфігурація CI/CD у репозиторії, рев'юється як код.

**Negative**
- Немає автоматичних прев'ю-деплоїв для PR.
- Сайт живе в підпапці: потрібен Vite `base: '/qr-code-generator/'`.

**Neutral**
- Потрібен GitHub remote і ввімкнений Pages (Source: GitHub Actions) — ручний крок власника.
- Перехід на інший статичний хостинг змінює лише deploy-job; `dist/` працює будь-де.

## Links

- Idea brief: [[../idea-brief.md]] §2, §5
- Architecture map: [[../architecture-map.md]] §Stack, §Conventions (CI)
- Related ADR: [[0001-stack-react-typescript-vite]]
