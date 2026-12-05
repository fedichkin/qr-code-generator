---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-05"
feature_size: "M"
ticket: ""
---

# 0007 — Тримати налаштування стилю плоским типізованим записом із дефолтами в `src/core/style`

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Fedichkin Denis (owner), Claude (design, сократичний прохід)

## Context

Рішення власника в сесії `roadmap` (spec §1): крок 2 закладає спільну структуру налаштувань стилю з усіма полями кроків 3–6, але без видимих елементів керування. Spec §8 OQ2 залишив `design` форму цієї структури, поки рішення роадмапа D1 (колір фону) і D2 (набір форм) відкриті. Структуру читатимуть рендер, експорт, панель стилю й правило читабельності кроку 7.

## Decision drivers

- Параметри з брифу §7: колір модулів, форма крапки, форма рамки й зіниці кутових очей, колір зіниці (за замовчуванням дорівнює кольору модулів).
- Лише суцільні кольори в v1 (`CLAUDE.md` §Constraints).
- Безпечна вставка SVG вимагає валідованих кольорів ([[0006-render-svg-string-and-inject-inline]]).
- Прев'ю цього кроку — «квадратні модулі, темне на світлому» (spec §3).

## Considered options

1. **Плоский запис** — `StyleSettings` з полями `moduleColor`, `backgroundColor`, `dotShape`, `eyeFrameShape`, `eyePupilShape`, `eyePupilColor`.
2. **Згрупований запис** — ті самі поля, вкладені в `colors`, `dots`, `eyes`.

## Decision outcome

**Chosen:** плоский запис.

```ts
interface StyleSettings {
  readonly moduleColor: HexColor;            // DEFAULT '#000000'
  readonly backgroundColor: HexColor;        // DEFAULT '#ffffff' — тимчасово, до рішення D1
  readonly dotShape: DotShape;               // 'square' (крок 5 розширить)
  readonly eyeFrameShape: EyeFrameShape;     // 'square' (крок 6 розширить)
  readonly eyePupilShape: EyePupilShape;     // 'square' (крок 6 розширить)
  readonly eyePupilColor: HexColor | null;   // null = як moduleColor
}
```

Оновлення одного поля — один рівень розгортання (`{ ...style, dotShape }`). Типи форм — об'єднання рядкових літералів, зараз лише `'square'`; коли кроки 5–6 додадуть варіанти, TypeScript покаже кожен `switch`, де їх ще не оброблено. Кольори QR — це дані експорту, а не тема інтерфейсу, тому вони живуть константами ядра, а не в `tokens.css`.

## Consequences

**Positive**
- Закриває spec §8 OQ2; кроки 3–6 отримують стабільну форму від першого дня.
- Рендер цього кроку вже читає всі поля, тож форми й кольори кроків 4–6 — розширення, а не переписування.

**Negative**
- Плоский запис гірше читається, якщо полів стане помітно більше (поки їх шість).
- `backgroundColor` може змінитися після рішення D1; тоді доведеться оновити дефолт або тип.

**Neutral**
- Перехід на згрупований запис пізніше — механічний рефакторинг усіх читачів.

## Links

- Spec: [[../spec.md]] §1, §3, §8
- SAD: [[../sad.md]] §5
- Related ADR: [[0006-render-svg-string-and-inject-inline]]
