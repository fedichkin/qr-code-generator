/// <reference lib="dom" />
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { MAX_CONTENT_BYTES } from './support/content';
import { chooseShape, showCurrent } from './support/dot-shape';
import { download, previewMarkup } from './support/download';
import { applyPupil, chooseEyes } from './support/eyes';
import { V1_REFERENCE } from './support/reference';

/*
 * c3-redesign spec §5 AC-09: the redesign changes the look of the page, never the code. For the
 * longest content, with the default style and with the most demanding one, the SVG file equals the
 * v1 file character by character, the PNG file has the same size and pixels, and the preview holds
 * the same SVG markup. The references in e2e/fixtures/v1-reference/ come from the v1 build (see
 * its README) and never change; `V1_REFERENCE_UPDATE=1` rewrites them from whatever build is
 * served, so it must never run against a build that contains the redesign.
 */

const UPDATE = process.env.V1_REFERENCE_UPDATE === '1';
const LONGEST = 'ж'.repeat(MAX_CONTENT_BYTES / 2);
const PUPIL = '#c8553d';

const STYLES: readonly (readonly [string, (page: Page) => Promise<void>])[] = [
  ['default', async () => {}],
  [
    'demanding',
    async (page) => {
      await chooseShape(page, 'Circle');
      await chooseEyes(page, 'Circle', 'Rounded');
      await applyPupil(page, PUPIL);
    },
  ],
];

/** The reference file; in update mode it is written from `actual` first. A missing file throws. */
async function reference(file: string, actual: Buffer | string): Promise<Buffer> {
  const url = new URL(file, V1_REFERENCE);
  if (UPDATE) {
    await mkdir(V1_REFERENCE, { recursive: true });
    await writeFile(url, actual);
  }
  return readFile(url);
}

for (const [name, applyStyle] of STYLES) {
  test.describe(`AC-09: the longest content with the ${name} style`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, LONGEST);
      await applyStyle(page);
    });

    test('downloads the v1 SVG, character by character', async ({ page }) => {
      const { bytes } = await download(page, 'SVG');
      const expected = await reference(`${name}.svg`, bytes);
      expect(bytes.toString('utf8')).toBe(expected.toString('utf8'));
    });

    test('downloads the v1 PNG, pixel for pixel', async ({ page }) => {
      const { bytes } = await download(page, 'PNG');
      const expected = PNG.sync.read(await reference(`${name}.png`, bytes));
      const actual = PNG.sync.read(bytes);
      expect([actual.width, actual.height]).toEqual([expected.width, expected.height]);
      expect(Buffer.compare(actual.data, expected.data), 'pixels differ from the v1 file').toBe(0);
    });

    test('previews the v1 SVG markup', async ({ page }) => {
      const markup = await previewMarkup(page);
      const expected = await reference(`${name}.preview.svg`, markup);
      expect(markup).toBe(expected.toString('utf8'));
    });
  });
}
