---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-04"
feature_size: ""
ticket: ""
---

# 0003 — Відділити чисте ядро `src/core` від UI-фіч `src/features`

- **Status:** Accepted
- **Date:** 2026-12-04
- **Deciders:** Fedichkin Denis (owner), Claude (survey, greenfield foundation)

## Context

Структура `src/` визначає, куди кожна фіча кладе файли і що саме тестується. Головна логіка (матриця, рендер форм, правило ризикованих налаштувань, експорт) не потребує React, а UI змінюватиметься частіше. Переставляти структуру згодом дорого: переміщення файлів і всіх імпортів.

## Decision drivers

- Якість інженерії: ядро покривається швидкими юніт-тестами без DOM (бриф §2).
- Власний SVG-рендер (ADR-0002) — чисті функції, яким не потрібен React.
- Можливість замінити UI-шар без переписування логіки (ADR-0001, Neutral).

## Considered options

1. **Чисте ядро + UI-фічі** — `src/core` (без React/DOM), `src/features/<feature>`, `src/shared/ui`, `src/shared/styles`, `src/app`; залежності лише всередину.
2. **Плоска структура** — `src/components` + `src/lib`, без правила залежностей.

## Decision outcome

**Chosen:** чисте ядро + UI-фічі. Легка версія гексагональної архітектури: логіка в центрі, інтерфейс зовні. Правило `core` не імпортує нічого з UI чи React перевіряється лінтером (ESLint `no-restricted-imports`), а не лише домовленістю.

## Consequences

**Positive**
- `src/core` тестується на 100% чистими юніт-тестами.
- Межа захищена лінтером і не розмивається з часом.
- Кожна фіча має очевидне місце: `src/features/<feature>/`.

**Negative**
- Для маленького проєкту більше папок і рішень «куди це покласти».

**Neutral**
- Злиття в плоску структуру згодом можливе, але потребує переміщення файлів та імпортів.

## Links

- Idea brief: [[../idea-brief.md]] §2
- Architecture map: [[../architecture-map.md]] §Module inventory
- Related ADR: [[0001-stack-react-typescript-vite]], [[0002-qr-rendering-own-svg-renderer]]
