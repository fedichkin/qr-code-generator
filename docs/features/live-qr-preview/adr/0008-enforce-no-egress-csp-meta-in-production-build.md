---
status: Accepted
owner: "Fedichkin Denis"
reviewers: []
updated_at: "2026-12-05"
feature_size: "M"
ticket: ""
---

# 0008 — Забороняти вихідні запити через CSP-meta в production-збірці

- **Status:** Accepted
- **Date:** 2026-12-05
- **Deciders:** Fedichkin Denis (owner), Claude (design, сократичний прохід)

## Context

Spec §6.1 вимагає, щоб вміст відвідувача не залишав браузер: ні мережа, ні сторонні скрипти. Без CSP це тримається лише на дисципліні коду й тестах. Прев'ю вставляє SVG-рядок через `dangerouslySetInnerHTML` ([[0006-render-svg-string-and-inject-inline]]), і security review (spec §6.1) перевіряє це місце окремо. GitHub Pages не дозволяє задавати HTTP-заголовки, тож CSP можна задати лише тегом `<meta>`.

## Decision drivers

- QG-3 «приватність» (sad.md §1): вміст не потрапляє в мережу (AC-10, spec §6.1).
- Другий рубіж для вставки SVG inline (ADR-0006).
- Хостинг GitHub Pages без власних заголовків (`docs/adr/0004-ci-github-actions-deploy-github-pages.md`).
- Dev-серверу Vite потрібен websocket для гарячого перезавантаження.

## Considered options

1. **CSP-meta лише в production-збірці** — Vite додає `<meta http-equiv="Content-Security-Policy">` у зібраний `index.html`; dev-сервер працює без неї.
2. **Без CSP** — приватність тримається на коді без мережевих викликів, а e2e перевіряє відсутність запитів через відстеження мережі Playwright.

## Decision outcome

**Chosen:** CSP-meta лише в production-збірці. Політика:

```
default-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self' data: blob:
```

- `connect-src 'none'` блокує `fetch`, XHR, WebSocket і `sendBeacon` з будь-якого коду, включно із залежностями.
- `default-src 'self'` забороняє інлайнові скрипти й стилі та сторонні джерела; Vite в production виносить CSS у файл, а SVG використовує атрибути представлення (`fill`), а не `style`.
- `img-src 'self' data: blob:` залишає місце для растеризації SVG у PNG у кроці 3.
- `frame-ancestors` у meta не працює й не задається.
- e2e на `vite preview` збирає з консолі порушення CSP і падає на будь-якому.

## Consequences

**Positive**
- Приватність гарантує браузер, а не лише відсутність мережевого коду; жодна залежність не може нічого надіслати.
- Ін'єкція скрипту через SVG-рядок (якби тип `HexColor` колись обійшли) не виконалася б.

**Negative**
- Кроки 3–7 не можуть використовувати інлайнові скрипти, атрибут `style` у розмітці чи зовнішні ресурси без зміни CSP і перегляду цього ADR.
- Додатковий шматок конфігурації збірки (`transformIndexHtml` у `vite.config.ts`).

**Neutral**
- Перехід на заголовки з'явиться, якщо хостинг зміниться; тоді додасться `frame-ancestors`.

## Links

- Spec: [[../spec.md]] §6.1, AC-10
- SAD: [[../sad.md]] §8
- Related ADR: [[0006-render-svg-string-and-inject-inline]], [[../../../adr/0004-ci-github-actions-deploy-github-pages]]
