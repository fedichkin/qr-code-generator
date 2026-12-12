import { expect, test } from '@playwright/test';
import { MAX_CONTENT_BYTES } from './support/content';
import { decodeLikeCamera, decodePreview } from './support/decode';
import { download } from './support/download';
import { SHAPES, chooseShape, showCurrent } from './support/dot-shape';

/*
 * dot-shape spec §6 «Декодування в CI» — the automated stand-in for AC-05 in CI (§7): every shape
 * × the longest content decodes from the phone-sized preview at DPR 2 and 3 and from both files.
 * Phone camera scans stay a manual ship check. Files are decoded camera-like (owner decision, T8).
 */

const MAX_LENGTH = 'ж'.repeat(MAX_CONTENT_BYTES / 2); // 2 bytes each: exactly the limit
const BYTES = Array.from(new TextEncoder().encode(MAX_LENGTH));

test('the content is the longest one that fits: 504 bytes', () => {
  expect(BYTES).toHaveLength(504);
});

for (const shape of SHAPES) {
  for (const deviceScaleFactor of [2, 3]) {
    test.describe(`phone preview (375×667, DPR ${deviceScaleFactor}, 14rem square)`, () => {
      test.use({ viewport: { width: 375, height: 667 }, deviceScaleFactor });

      test(`AC-05: ${shape} × 504 bytes decodes from the preview character for character`, async ({
        page,
      }) => {
        await page.goto('./');
        await showCurrent(page, MAX_LENGTH);
        await chooseShape(page, shape);

        const decoded = await decodePreview(page, 'QR code for your text');

        expect(decoded, 'the code was not recognised').not.toBeNull();
        expect(decoded!.text).toBe(MAX_LENGTH);
        expect(decoded!.bytes).toEqual(BYTES);
      });
    });
  }

  test(`AC-05: ${shape} × 504 bytes decodes from the downloaded PNG and SVG`, async ({ page }) => {
    await page.goto('./');
    await showCurrent(page, MAX_LENGTH);
    await chooseShape(page, shape);

    const png = (await download(page, 'PNG')).bytes;
    const svg = (await download(page, 'SVG')).bytes.toString('utf8');

    expect((await decodeLikeCamera(page, { png })).text).toBe(MAX_LENGTH);
    expect((await decodeLikeCamera(page, { svg })).text).toBe(MAX_LENGTH);
  });
}
