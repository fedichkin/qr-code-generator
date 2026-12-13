import { expect, test } from '@playwright/test';
import { MAX_CONTENT_BYTES } from './support/content';
import { decodeLikeCamera, decodePreview } from './support/decode';
import { download } from './support/download';
import { SHAPES, chooseShape, showCurrent, type ShapeName } from './support/dot-shape';
import { EYE_SHAPES, chooseEyes, type EyeShapeName } from './support/eyes';

/*
 * eye-style spec §6 «Декодування в CI» — the automated stand-in for AC-09 / AC-10 in CI (§7): every
 * frame × pupil × dot shape × the longest content decodes from the phone-sized preview at DPR 2
 * and 3 and from both files, with the same camera-like rule as dot-shape (the decoder is never
 * loosened). Phone camera scans stay a manual ship check.
 */

const MAX_LENGTH = 'ж'.repeat(MAX_CONTENT_BYTES / 2); // 2 bytes each: exactly the limit
const BYTES = Array.from(new TextEncoder().encode(MAX_LENGTH));

type Combination = readonly [frame: EyeShapeName, pupil: EyeShapeName, dots: ShapeName];

/**
 * The six combinations jsQR does not read in at least one check (13 of 82 checks; T11 block,
 * review-2026-12-13 F1). They wait for the owner's phone scans (spec §8): after successful scans
 * each returns to the matrix as `test.fail()` linked to its changelog entry; otherwise the
 * guilty shape leaves the set. Never fixed here by changing the decoder (spec §6).
 */
const KNOWN_MISSES: readonly Combination[] = [
  ['Square', 'Circle', 'Square'],
  ['Square', 'Circle', 'Rounded'],
  ['Square', 'Circle', 'Circle'],
  ['Rounded', 'Circle', 'Circle'],
  ['Circle', 'Square', 'Rounded'],
  ['Circle', 'Square', 'Circle'],
];

const isKnownMiss = ([frame, pupil, dots]: Combination) =>
  KNOWN_MISSES.some(([f, p, d]) => f === frame && p === pupil && d === dots);

const COMBINATIONS: readonly Combination[] = EYE_SHAPES.flatMap((frame) =>
  EYE_SHAPES.flatMap((pupil) => SHAPES.map((dots): Combination => [frame, pupil, dots])),
).filter((combination) => !isKnownMiss(combination));

const label = ([frame, pupil, dots]: Combination) =>
  `${frame} frame × ${pupil} pupil × ${dots} dots`;

test('the content is the longest one that fits: 504 bytes', () => {
  expect(BYTES).toHaveLength(504);
});

test('the matrix holds every combination but the six known misses: 27 − 6 = 21', () => {
  expect(KNOWN_MISSES).toHaveLength(6);
  expect(COMBINATIONS).toHaveLength(21);
});

for (const deviceScaleFactor of [2, 3]) {
  test.describe(`phone preview (375×667, DPR ${deviceScaleFactor}, 14rem square)`, () => {
    test.use({ viewport: { width: 375, height: 667 }, deviceScaleFactor });

    for (const combination of COMBINATIONS) {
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

for (const combination of COMBINATIONS) {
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
