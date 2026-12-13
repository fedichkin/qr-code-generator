---
id: "T18"
title: "Закомітити `e2e/eye-style-decode.spec.ts` з 21 поєднанням, яке декодує CI, і виключити 6 відомих провалів із посиланням на T11 / F1 (рев'ю F3)"
layer: "tests"
deps: ["T8", "T9"]
blocks: []
acs: ["AC-09", "AC-10"]
files_hint: ["e2e/eye-style-decode.spec.ts"]
owner: "Fedichkin Denis"
estimate: "S"
context_budget: "S"
status: "done"
step: "COMMIT"
---

# T18 — Закомітити `e2e/eye-style-decode.spec.ts` з 21 поєднанням, яке декодує CI, і виключити 6 відомих провалів із посиланням на T11 / F1 (рев'ю F3)

## Origin

Follow-up задача з рев'ю `docs/features/eye-style/_review/review-2026-12-13.md` (рішення власника — Fix now).

## Definition of Done

`e2e/eye-style-decode.spec.ts` декодує 504 байти (`ж` × 252) символ у символ для кожного з 21 поєднання рамка × зіниця × крапки, яке читає jsQR: прев'ю 375×667 при DPR 2 і 3 (`decodePreview`) та обидва файли (`decodeLikeCamera`). Правило декодера не змінено. 6 поєднань із таблиці T11 перелічено в одному місці як `KNOWN_MISSES` з коментарем-посиланням на T11 і спец §8 (F1) і пропущено з матриці; тест-охоронець перевіряє, що матриця має 27 − 6 = 21 поєднання. Після рішення F1 вони повертаються як `test.fail()` з посиланням на changelog.
