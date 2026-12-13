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

/** One test per surface: the preview at DPR 2, at DPR 3, and both downloaded files together. */
type Surface = 'dpr2' | 'dpr3' | 'files';
const SURFACES: readonly Surface[] = ['dpr2', 'dpr3', 'files'];

/**
 * The 13 checks jsQR does not read, in six combinations (T11 block, review-2026-12-13 F1 and
 * R2-2). Only those checks are skipped; the other checks of the same combinations run. They wait
 * for the owner's phone scans (spec §8): after successful scans exactly these 13 checks return
 * to the matrix as `test.fail()` linked to the changelog entry (a `test.fail()` on a check that
 * passes is itself a failure); otherwise the guilty shape leaves the set. Never fixed here by
 * changing the decoder (spec §6).
 */
const KNOWN_MISSES: readonly { combination: Combination; surfaces: readonly Surface[] }[] = [
  { combination: ['Square', 'Circle', 'Square'], surfaces: ['dpr3'] },
  { combination: ['Square', 'Circle', 'Rounded'], surfaces: ['dpr2', 'dpr3', 'files'] }, // SVG
  { combination: ['Square', 'Circle', 'Circle'], surfaces: ['dpr2', 'dpr3', 'files'] }, // SVG
  { combination: ['Rounded', 'Circle', 'Circle'], surfaces: ['dpr2', 'dpr3'] },
  { combination: ['Circle', 'Square', 'Rounded'], surfaces: ['dpr3'] },
  { combination: ['Circle', 'Square', 'Circle'], surfaces: ['dpr2', 'dpr3', 'files'] }, // PNG
];

const sameCombination = (a: Combination, b: Combination) => a.every((shape, i) => shape === b[i]);

const isKnownMiss = (combination: Combination, surface: Surface) =>
  KNOWN_MISSES.some(
    (miss) => sameCombination(miss.combination, combination) && miss.surfaces.includes(surface),
  );

const ALL_COMBINATIONS: readonly Combination[] = EYE_SHAPES.flatMap((frame) =>
  EYE_SHAPES.flatMap((pupil) => SHAPES.map((dots): Combination => [frame, pupil, dots])),
);

/** The combinations checked on one surface. */
const combinationsFor = (surface: Surface): readonly Combination[] =>
  ALL_COMBINATIONS.filter((combination) => !isKnownMiss(combination, surface));

const label = ([frame, pupil, dots]: Combination) =>
  `${frame} frame × ${pupil} pupil × ${dots} dots`;

test('the content is the longest one that fits: 504 bytes', () => {
  expect(BYTES).toHaveLength(504);
});

test('the matrix skips only the 13 known-miss checks of six combinations: 81 − 13 = 68', () => {
  expect(ALL_COMBINATIONS).toHaveLength(27);
  expect(KNOWN_MISSES).toHaveLength(6);
  const skipped = SURFACES.flatMap((surface) =>
    ALL_COMBINATIONS.filter((combination) => isKnownMiss(combination, surface)),
  );
  expect(skipped).toHaveLength(13);
  expect(SURFACES.flatMap(combinationsFor)).toHaveLength(81 - 13);
});

for (const deviceScaleFactor of [2, 3]) {
  test.describe(`phone preview (375×667, DPR ${deviceScaleFactor}, 14rem square)`, () => {
    test.use({ viewport: { width: 375, height: 667 }, deviceScaleFactor });

    for (const combination of combinationsFor(deviceScaleFactor === 2 ? 'dpr2' : 'dpr3')) {
      const [frame, pupil, dots] = combination;
      test(`AC-09: ${label(combination)} × 504 bytes decodes from the preview character for character`, async ({
        page,
      }) => {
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

for (const combination of combinationsFor('files')) {
  const [frame, pupil, dots] = combination;
  test(`AC-09: ${label(combination)} × 504 bytes decodes from the downloaded PNG and SVG`, async ({
    page,
  }) => {
    await page.goto('./');
    await showCurrent(page, MAX_LENGTH);
    await chooseShape(page, dots);
    await chooseEyes(page, frame, pupil);

    const png = (await download(page, 'PNG')).bytes;
    const svg = (await download(page, 'SVG')).bytes.toString('utf8');

    expect((await decodeLikeCamera(page, { png })).text, 'PNG').toBe(MAX_LENGTH);
    expect((await decodeLikeCamera(page, { svg })).text, 'SVG').toBe(MAX_LENGTH);
  });
}
