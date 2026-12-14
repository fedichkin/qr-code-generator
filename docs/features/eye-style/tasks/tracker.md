# Tracker — eye-style

> Status of every task in the epic. `implement` updates **Status** and **Step** after every
> subagent it runs (and commits them with the task), so this table shows where the run is right now.
> Status: `todo` · `in_progress` · `blocked` · `review` · `done`.
> Step: `SELECT` · `RED` · `GREEN` · `REFACTOR` · `GATE` · `REVIEW` · `COMMIT` (`—` before the task starts).
> A `blocked` row carries its reason in Step, e.g. `GATE — lint red after 3 retries`.

| # | Task | Layer | Owner | Estimate | Blocked by | Status | Step |
|---|---|---|---|---|---|---|---|
| T1 | Розширити `EyeFrameShape` / `EyePupilShape` до трьох форм, додати `EYE_FRAME_SHAPES` / `EYE_PUPIL_SHAPES` / гарди й геометрію рамок і зіниць у `src/core/render/shapes.ts` | domain | Fedichkin Denis | M | — | done | COMMIT |
| T2 | Рендер: `shape-rendering="geometricPrecision"` лише на `<path>` неквадратних рамок і зіниць, юніт-матриця 9 поєднань | domain | Fedichkin Denis | S | T1, T9 | done | COMMIT |
| T3 | `src/core/colors`: ціль `pupil`, код `pupil-background`, обидва інваріанти в `applyColor`, `followModuleColor`, правила зіниці в `swapColors` / `resetColors`, `PUPIL_SWATCHES` | domain | Fedichkin Denis | M | — | done | COMMIT |
| T4 | Винести групу радіокнопок-карток із `DotShapeSettings` у `src/shared/ui/ShapeOptions` з необов'язковим `headingLevel` | ui | Fedichkin Denis | S | — | done | COMMIT |
| T5 | `ColorField`: необов'язковий перший варіант групи зразків «Same as module color» (`follow`) і похідний показ кольору модулів | ui | Fedichkin Denis | M | — | done | COMMIT |
| T6 | `ColorSettings`: третя група «Pupil color», маршрутизація `pupil-background`, «дорівнює показаному», `act` на три чернетки, текст у `messages.ts` | ui | Fedichkin Denis | L | T3, T5 | done | COMMIT |
| T7 | Нова фіча `src/features/eye-shape`: `EyeShapeSettings` («Corner eyes», дві групи `ShapeOptions`), `EyeThumbnail`, `labels.ts` | ui | Fedichkin Denis | M | T1, T4 | done | COMMIT |
| T8 | Підключити `EyeShapeSettings` в області `settings` `App` під `DotShapeSettings` | wiring | Fedichkin Denis | S | T2, T6, T7 | done | COMMIT |
| T9 | e2e-харнес: контрольні точки очей, суміш із третім кольором, модулі ока поза порівнянням матриць, еталони квадратних очей для трьох форм крапок | tests | Fedichkin Denis | M | — | done | COMMIT |
| T10 | e2e: файли й прев'ю для 9 поєднань очей × 3 пари кольорів — контрольні точки, три/два значення `fill`, допуск суміші, квадратні очі піксель у піксель | tests | Fedichkin Denis | M | T8, T9 | done | COMMIT |
| T11 | e2e-декодер, параметризований 27 поєднаннями (рамка × зіниця × крапки): 504 байти з прев'ю телефона при DPR 2 і 3 і з обох файлів | tests | Fedichkin Denis | M | T8, T9 | done | COMMIT — phone scans 36/36 (AC-09); the 14 jsQR misses are `test.fail` |
| T12 | e2e: потоки кольору зіниці (follow, власний, `pupil-background`, формат), Swap / Reset із зіницею, незавершений hex перед зміною форми, задовгий вміст | tests | Fedichkin Denis | M | T8 | done | COMMIT |
| T13 | e2e: клавіатура (Tab, стрілки, пробіл), axe, телефонні в'юпорти 360×640 / 390×844, ціль дотику ≥ 44×44, CLS = 0; контраст токенів мініатюр | tests | Fedichkin Denis | M | T8 | done | COMMIT |
| T14 | e2e: налаштування очей не пишуться в адресу / сховище / мережу, перезавантаження дає квадрати й «Same as module color», bfcache зберігає їх, 0 порушень CSP | tests | Fedichkin Denis | S | T8 | done | COMMIT |
| T15 | e2e latency: ≤ 100 мс p95 від вибору форми рамки / зіниці / кольору зіниці до прев'ю на 504 байтах; latency-e2e кроків 2, 4, 5 з круглими очима й полем зіниці | tests | Fedichkin Denis | S | T8 | done | COMMIT |
| T16 | Документи: реєстрація `ShapeOptions` / `EyeShapeSettings` / `EyeThumbnail` у `docs/design-system.md`, зона кроку 6 у `docs/roadmap.md` (R5), закрити питання `qr-colors/spec.md` §8 (R10) | docs | Fedichkin Denis | S | T8 | done | COMMIT |
| T17 | Виправити кількість поєднань, яких не декодує CI, з 5 на 6 у T11 і tracker.md (рев'ю F2) | docs | Fedichkin Denis | XS | — | done | COMMIT |
| T18 | Закомітити `e2e/eye-style-decode.spec.ts` з 21 поєднанням, яке декодує CI, і виключити 6 відомих провалів із посиланням на T11 / F1 (рев'ю F3) | tests | Fedichkin Denis | S | T8, T9 | done | COMMIT |
| T19 | Компонентний тест стану `empty · blank-hex` поля зіниці (follow і власний колір) і посилання на 4 стани SCR-01 у T5 / T6 (рев'ю F4) | tests | Fedichkin Denis | XS | T6 | done | COMMIT |
| T20 | Повернути точні перевірки квадратних очей у старих e2e-наборах і `tolerance = 0` за замовчуванням в `eyeProbe` (рев'ю F5) | tests | Fedichkin Denis | S | T9 | done | COMMIT |
| T21 | Типізувати код помилки `applyColor` як `'same-colors' \| 'pupil-background'` і прибрати runtime-fallback у `ColorSettings` (рев'ю F6) | domain | Fedichkin Denis | XS | T3, T6 | done | COMMIT |
| T22 | Прибрати зайві явні `, 0` у `eyeProbe` і повторну перевірку контрольних точок PNG в `e2e/eye-style-download.spec.ts` (рев'ю R2-1) | tests | Fedichkin Denis | XS | T10, T20 | done | COMMIT |
| T23 | Вести `KNOWN_MISSES` за парою «поєднання × поверхня», щоб 5 зелених перевірок 6 поєднань запускались, і уточнити план `test.fail()` у spec §8 (рев'ю R2-2) | tests | Fedichkin Denis | S | T18 | done | COMMIT |
| T24 | Виправити застарілі тексти про обсяг декодування: заголовок `e2e/eye-style-decode.spec.ts` і блок T11 (рев'ю R2-3) | docs | Fedichkin Denis | XS | T23 | done | COMMIT |
| T25 | Розділити поверхню `files` на `png` і `svg` в `e2e/eye-style-decode.spec.ts`, щоб 2 зелені декодування PNG відомих провалів запускались (рев'ю R3-1) | tests | Fedichkin Denis | XS | T23 | done | COMMIT |
| T26 | Створювати всі 108 тестів декодування і пропускати 14 відомих провалів через `test.skip(...)` усередині тесту, щоб звіт показував «14 skipped» (рев'ю R3-2) | tests | Fedichkin Denis | XS | T25 | done | COMMIT |
| T27 | Позначити старі числа в блоці T11 («81 перевірка, 13 провалів, 69 зелених», «68 із 81») як стан до T25 з посиланням на примітку ¹ (рев'ю R4-1) | docs | Fedichkin Denis | XS | T25 | done | COMMIT |
| T28 | Будувати цикли тестів декодування з тих самих мап поверхонь, що й `SURFACES`, щоб сторожова перевірка рахувала створені тести (рев'ю R4-2) | tests | Fedichkin Denis | XS | T26 | done | COMMIT |
| T29 | Правка spec §6 «Сканування телефонами»: модель і версію ОС телефонів для цього кроку не записують (рішення власника 2026-12-14); changelog посилається на правку (рев'ю R6-1) | docs | Fedichkin Denis | XS | T11 | done | COMMIT |
| T30 | Changelog: AC-01 «піксель у піксель … в тому самому браузері на тій самій ОС» замість «байт у байт», дата гейту 2026-12-14, посилання на fix-record і зелений CI-прогін 49262377058 (рев'ю R6-2) | docs | Fedichkin Denis | XS | T29 | done | COMMIT |
| T31 | README еталонів: чотири Linux-файли квадратних крапок знято з `dbfe072` і прийнято, бо вони піксель у піксель збігаються з `darwin/`-еталонами з `fe1df61` (рев'ю R6-3) | docs | Fedichkin Denis | XS | — | done | COMMIT |
| T32 | README еталонів: процедура генерації `linux/` у CI тимчасовою гілкою з повним текстом workflow (рев'ю R6-4) | docs | Fedichkin Denis | XS | T31 | done | COMMIT |
| T33 | Оновити поле `step` у T11 відповідно до tracker: «COMMIT — phone scans 36/36 (AC-09); the 14 jsQR misses are `test.fail`» (рев'ю R6-5) | docs | Fedichkin Denis | XS | T11 | done | COMMIT |
| T34 | SAD QG-1 «How verify»: модель і версію ОС телефонів не записують, як у правці spec §6 (рев'ю R7-1) | docs | Fedichkin Denis | XS | T29 | done | COMMIT |
| T35 | README еталонів: `--grep` обов'язковий в обох командах workflow для `linux/`, крок 4 копіює лише файли цього коміту (рев'ю R7-2) | docs | Fedichkin Denis | XS | T32 | done | COMMIT |
| T36 | Changelog: причина червоного Linux-прогону — еталони AC-01 лише для macOS і надто сувора умова AC-13 «картка на екрані», а не «два надто суворі тести» (рев'ю R7-3) | docs | Fedichkin Denis | XS | T30 | todo | SELECT |

**Total:** 36 tasks (T17–T21 — follow-up з рев'ю 2026-12-13, T22–T24 — раунд 2, T25–T26 — раунд 3, T27–T28 — раунд 4, T29–T33 — раунд 6, T34–T36 — раунд 7, `review-2026-12-14.md`), ~8 person-days.
