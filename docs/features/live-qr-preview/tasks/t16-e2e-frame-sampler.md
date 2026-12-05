---
id: T16
title: "e2e-семплер кадрів для AC-07: жоден кадр не показує неприглушений код для іншого вмісту"
layer: "tests"
deps: ["T15"]
blocks: []
acs: ["AC-07"]
files_hint: ["e2e/frames.spec.ts"]
owner: "Fedichkin Denis"
estimate: "M"
origin: "review-2026-12-05 F2"
status: "done"
step: "COMMIT"
---

# T16 — e2e-семплер кадрів для AC-07: жоден кадр не показує неприглушений код для іншого вмісту

## Place in the sequence

- **Blocked by:** T15 · **Origin:** follow-up зі знахідки F2 рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

Інваріант AC-07 тримається лише завдяки будові коду; компонентний тест під `act()` не зловить `useDeferredValue` чи асинхронне превʼю.

## Inlined context

Семплер на `requestAnimationFrame` у сторінці записує на кожному кадрі `textarea.value`, `aria-label` превʼю та `innerHTML` SVG. Після завершення для кожного унікального значення поля беремо усталений стан (заповнити значення, прочитати) і порівнюємо з кожним кадром, де поле мало це значення. Негативний контроль: доводимо, що порівняння зловило б розбіжність (кадр з іншим SVG).

## Edge cases

| Case | Expected |
|---|---|
| Швидкий набір 30 символів | кожен кадр узгоджений |
| Вставка понад межу після поточного коду | кадр із новим значенням ніколи не показує «QR code for your text» зі старим SVG |

## Definition of Done

- [ ] `e2e/frames.spec.ts` проходить: на кожному `requestAnimationFrame` під час швидкого набору й великої вставки назва прев'ю та SVG відповідають усталеному стану для `textarea.value` того кадру; тест падає, якщо превʼю відстає на кадр
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
