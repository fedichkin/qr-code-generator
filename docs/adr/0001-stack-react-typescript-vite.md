---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-04"
feature_size: ""
ticket: ""
---

# 0001 — Будувати застосунок на React + TypeScript + Vite як статичну SPA

- **Status:** Accepted
- **Date:** 2026-12-04
- **Deciders:** Fedichkin Denis (owner), Claude (survey, greenfield foundation)

## Context

Репозиторій порожній. Бриф (`docs/idea-brief.md` §5, §7) фіксує суто клієнтський вебзастосунок без сервера: QR перебудовується наживо, експорт PNG/SVG, статичний хостинг. Стек визначає структуру, тести й кожен майбутній компонент, тож заміна згодом означає переписування всього UI.

## Decision drivers

- Без сервера: результат збірки — статичні файли (бриф §5).
- Живе оновлення без кнопки «згенерувати» — потрібна реактивна модель UI (бриф §5, §7).
- Портфоліо: впізнаваний стек і якість інженерії (тести, CI) (бриф §2).
- Навчальна мета: зрозумілий інструментарій з широкою документацією (бриф §2).

## Considered options

1. **React + TypeScript + Vite** — найпоширеніша бібліотека компонентів, типізація, швидкий збирач зі статичним білдом.
2. **Svelte 5 + TypeScript + Vite** — компільована реактивність, менше коду й легший бандл.
3. **Vanilla TypeScript + Vite** — без фреймворку, ручне керування DOM і станом.

## Decision outcome

**Chosen:** React + TypeScript + Vite. Найкраще відповідає цілі «портфоліо + якість інженерії»: впізнаваний стек, зріла екосистема тестування (Vitest + Testing Library), а Vite дає статичну збірку без сервера.

## Consequences

**Positive**
- Широка екосистема й документація, прямий шлях до тестів компонентів.
- Статична збірка `dist/` придатна для будь-якого статичного хостингу.
- TypeScript strict ловить помилки типів до запуску.

**Negative**
- Бандл більший, ніж у Svelte чи vanilla (≈45 KB React runtime), для однієї сторінки це надлишково.
- Живе оновлення вимагає розуміти модель рендеру React (перемальовування, мемоізація).

**Neutral**
- Перехід на інший фреймворк зачепить лише `src/app`, `src/features`, `src/shared/ui`; `src/core` від React не залежить (ADR-0003).

## Links

- Idea brief: [[../idea-brief.md]] §5, §7
- Architecture map: [[../architecture-map.md]] §Stack
- Related ADR: [[0002-qr-rendering-own-svg-renderer]], [[0003-module-style-pure-core-feature-ui]]
