import { expect, test } from '@playwright/test';
import { MAX_CONTENT_BYTES } from './support/content';
import { decodeLikeCamera, decodePreview } from './support/decode';
import { download } from './support/download';
import { SHAPES, chooseShape, showCurrent, type ShapeName } from './support/dot-shape';
import { EYE_SHAPES, chooseEyes, type EyeShapeName } from './support/eyes';

/*
 * eye-style spec §6 «Декодування в CI» — the automated stand-in for AC-09 / AC-10 in CI (§7): every
 * frame × pupil × dot shape × the longest content decodes from the phone-sized preview at DPR 2
 * and 3 and from both files, except the checks listed in `KNOWN_MISSES`, with the same camera-like
 * rule as dot-shape (the decoder is never loosened). Phone camera scans stay a manual ship check.
 */

const MAX_LENGTH = 'ж'.repeat(MAX_CONTENT_BYTES / 2); // 2 bytes each: exactly the limit
const BYTES = Array.from(new TextEncoder().encode(MAX_LENGTH));

type Combination = readonly [frame: EyeShapeName, pupil: EyeShapeName, dots: ShapeName];

/**
 * One test per surface: the preview at DPR 2, at DPR 3, the downloaded PNG and the downloaded SVG.
 * The test loops iterate these maps and `SURFACES` is built from their keys, so the guard below
 * counts the tests that are actually generated.
 */
const PREVIEW_SURFACES = { dpr2: 2, dpr3: 3 } as const;
const FILE_SURFACES = { png: 'PNG', svg: 'SVG' } as const;
type Surface = keyof typeof PREVIEW_SURFACES | keyof typeof FILE_SURFACES;
const entries = <K extends string, V>(map: Readonly<Record<K, V>>) =>
  Object.entries(map) as [K, V][];
const SURFACES: readonly Surface[] = [
  ...entries(PREVIEW_SURFACES).map(([surface]) => surface),
  ...entries(FILE_SURFACES).map(([surface]) => surface),
];

/**
 * The 14 checks jsQR does not read, in six combinations (T11 block, review-2026-12-13 F1, R2-2;
 * T25 found the Circle × Square × Circle SVG miss that the combined file test hid behind its PNG
 * miss). Every check is still generated; these 14 call `test.skip` in `skipKnownMiss`, so the
 * report lists them as skipped, and the other checks of the same combinations run. They wait for
 * the owner's phone scans (spec §8): after successful scans `test.skip` there becomes `test.fail`
 * with the changelog entry as the reason (a `test.fail()` on a check that passes is itself a
 * failure); otherwise the guilty shape leaves the set. Never fixed here by changing the decoder
 * (spec §6).
 */
const KNOWN_MISSES: readonly { combination: Combination; surfaces: readonly Surface[] }[] = [
  { combination: ['Square', 'Circle', 'Square'], surfaces: ['dpr3'] },
  { combination: ['Square', 'Circle', 'Rounded'], surfaces: ['dpr2', 'dpr3', 'svg'] },
  { combination: ['Square', 'Circle', 'Circle'], surfaces: ['dpr2', 'dpr3', 'svg'] },
  { combination: ['Rounded', 'Circle', 'Circle'], surfaces: ['dpr2', 'dpr3'] },
  { combination: ['Circle', 'Square', 'Rounded'], surfaces: ['dpr3'] },
  { combination: ['Circle', 'Square', 'Circle'], surfaces: ['dpr2', 'dpr3', 'png', 'svg'] },
];

const sameCombination = (a: Combination, b: Combination) => a.every((shape, i) => shape === b[i]);

const isKnownMiss = (combination: Combination, surface: Surface) =>
  KNOWN_MISSES.some(
    (miss) => sameCombination(miss.combination, combination) && miss.surfaces.includes(surface),
  );

const ALL_COMBINATIONS: readonly Combination[] = EYE_SHAPES.flatMap((frame) =>
  EYE_SHAPES.flatMap((pupil) => SHAPES.map((dots): Combination => [frame, pupil, dots])),
);

/** Skips a known-miss check from inside its test, so the report counts it as skipped. */
const skipKnownMiss = (combination: Combination, surface: Surface) =>
  test.skip(
    isKnownMiss(combination, surface),
    'F1 / T11: jsQR miss, awaiting phone scans (eye-style spec §8)',
  );

const label = ([frame, pupil, dots]: Combination) =>
  `${frame} frame × ${pupil} pupil × ${dots} dots`;

test('the content is the longest one that fits: 504 bytes', () => {
  expect(BYTES).toHaveLength(504);
});

test('the matrix skips only the 14 known-miss checks of six combinations: 108 − 14 = 94', () => {
  expect(SURFACES).toEqual(['dpr2', 'dpr3', 'png', 'svg']);
  expect(ALL_COMBINATIONS).toHaveLength(27);
  expect(KNOWN_MISSES).toHaveLength(6);
  const checks = SURFACES.flatMap((surface) =>
    ALL_COMBINATIONS.map((combination) => isKnownMiss(combination, surface)),
  );
  expect(checks).toHaveLength(108);
  expect(checks.filter(Boolean)).toHaveLength(14);
});

for (const [surface, deviceScaleFactor] of entries(PREVIEW_SURFACES)) {
  test.describe(`phone preview (375×667, DPR ${deviceScaleFactor}, 14rem square)`, () => {
    test.use({ viewport: { width: 375, height: 667 }, deviceScaleFactor });

    for (const combination of ALL_COMBINATIONS) {
      const [frame, pupil, dots] = combination;
      test(`AC-09: ${label(combination)} × 504 bytes decodes from the preview character for character`, async ({
        page,
      }) => {
        skipKnownMiss(combination, surface);
        await page.goto('./');
        await showCurrent(page, MAX_LENGTH);
        await chooseShape(page, dots);
        await chooseEyes(page, frame, pupil);

        const decoded = await decodePreview(page, 'QR code for your text');

        expect(decoded, 'the code was not recognised').not.toBeNull();
        expect(decoded!.text).toBe(MAX_LENGTH);
        expect(decoded!.bytes).toEqual(BYTES);
      });
    }
  });
}

for (const [surface, format] of entries(FILE_SURFACES)) {
  for (const combination of ALL_COMBINATIONS) {
    const [frame, pupil, dots] = combination;
    test(`AC-09: ${label(combination)} × 504 bytes decodes from the downloaded ${format}`, async ({
      page,
    }) => {
      skipKnownMiss(combination, surface);
      await page.goto('./');
      await showCurrent(page, MAX_LENGTH);
      await chooseShape(page, dots);
      await chooseEyes(page, frame, pupil);

      const file = (await download(page, format)).bytes;
      const decoded = await decodeLikeCamera(
        page,
        format === 'PNG' ? { png: file } : { svg: file.toString('utf8') },
      );

      expect(decoded.text).toBe(MAX_LENGTH);
    });
  }
}
