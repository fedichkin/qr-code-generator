---
id: T15
title: "Обмежити код версією 17 (504 байти UTF-8): новий ADR замість ADR-0002, прибрати `test.fail` R1"
layer: "domain"
deps: []
blocks: []
acs: ["AC-09", "AC-05"]
files_hint: ["src/core/qr/qr.ts", "src/core/qr/qr.test.ts", "e2e/decode.spec.ts", "e2e/live-preview.spec.ts", "e2e/a11y-layout.spec.ts", "e2e/latency.spec.ts", "docs/features/live-qr-preview/adr/", "docs/features/live-qr-preview/sad.md", "docs/features/live-qr-preview/data-model.md", "docs/features/live-qr-preview/screens.md", "docs/features/live-qr-preview/test-plan.md"]
owner: "Fedichkin Denis"
estimate: "M"
origin: "review-2026-12-05 F1"
status: "done"
step: "COMMIT"
---

# T15 — Обмежити код версією 17 (504 байти UTF-8): новий ADR замість ADR-0002, прибрати `test.fail` R1

## Place in the sequence

- **Blocked by:** — · **Origin:** follow-up зі знахідки F1 рев'ю — [review-2026-12-05.md](../_review/review-2026-12-05.md).

## Why

Вміст максимальної довжини (версія 40) не декодується з прев'ю 14rem на телефоні; розрив сховано за `test.fail`.

## Inlined context

Замір (2026-12-05, 40 версій × 3 форми вмісту, прев'ю 14rem, 375×667, jsQR): при DPR 2 і 3 декодується кожна версія ≤ 17; при DPR 1 — кожна ≤ 14; вище 17 результат нестабільний. Ідеально растрова матриця декодується в усіх версіях 1–40, тобто кодер правильний, а межу задає растеризація дробових модулів. Згладжування (`geometricPrecision`) не допомагає. Власник обрав **v17 · 504 байти** (DPR 2–3 — усі реальні телефони 375 px).

## Edge cases

| Case | Expected |
|---|---|
| Вміст рівно 504 байти UTF-8 | `ok`, версія 17 |
| 505 байт | `too-long` без виклику `uqr` |
| 252 кириличні літери (504 байти) / 253 (506) | ok / too-long |
| Найдовший зразок на 14rem при DPR 2 і 3 | декодується символ у символ |

## Definition of Done

- [ ] `maxVersion: 17`, `MAX_CONTENT_BYTES = 504`; unit-тест межі 504/505 з двох боків; e2e: зразок максимальної довжини (504 байти) декодується з прев'ю 14rem при DPR 2 і 3 без `test.fail`; ADR-0009 Accepted, ADR-0002 Superseded; sad/data-model/screens/test-plan оновлено
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm test`, `pnpm test:e2e` чисті
