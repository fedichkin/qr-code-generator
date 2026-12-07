---
id: T14
title: "e2e гонки AC-05: `holdPng` / `releasePng` замість фіксованої затримки 1 с"
layer: "tests"
deps: []
blocks: []
acs: ["AC-05", "AC-09"]
files_hint: ["e2e/download.spec.ts", "e2e/download-states.spec.ts", "e2e/support/download.ts"]
owner: "Fedichkin Denis"
estimate: "S"
origin: "review-2026-12-07 F1"
status: "done"
step: "COMMIT"
---

# T14 — e2e гонки AC-05: `holdPng` / `releasePng` замість фіксованої затримки 1 с

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F1 рев'ю — [review-2026-12-07.md](../_review/review-2026-12-07.md).

## Why

Тест гонки AC-05 тримає `toBlob` рівно 1 с через `setTimeout`. На повільному CI PNG може завершитися раніше, ніж зміниться поле, і тест стане flaky, а перевірка знімка на момент натискання нічого не доведе.

## Inlined context

Узяти патерн `holdPng` / `releasePng` з `e2e/download-states.spec.ts:31-47`. Якщо хелпер потрібен у двох файлах, винести його в `e2e/support/download.ts`. Код фічі не змінювати.

## Edge cases

| Case | Expected |
|---|---|
| гілка «введено ще текст» | рядок «PNG download started.», файл декодується в `CONTENT` |
| гілки «текст задовгий» / «очищено» | поведінка як зараз, але без фіксованої затримки |

## Definition of Done

- [ ] `e2e/download.spec.ts` AC-05 утримує PNG керованим промісом, змінює поле під час утримання й відпускає; фіксованих `setTimeout` немає; тест зелений
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
