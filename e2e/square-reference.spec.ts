/// <reference lib="dom" />
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { MAX_CONTENT_BYTES } from './support/content';
import { download, type ColourPair } from './support/download';

/*
 * dot-shape spec §5 AC-01 (the square sentence), ADR-0002 «Квадрат піксель у піксель»: the PNG for
 * the square shape covers exactly the pixels of the PNG the render made before the step. The
 * reference PNGs in e2e/fixtures/square-reference/ were downloaded from the build before the step
 * (see its README); `SQUARE_REFERENCE_UPDATE=1` rewrites them from whatever build is served.
 */

const FIXTURES = new URL('./fixtures/square-reference/', import.meta.url);
const UPDATE = process.env.SQUARE_REFERENCE_UPDATE === '1';

const CONTENTS = [
  ['link', 'https://example.com'],
  ['max', 'ж'.repeat(MAX_CONTENT_BYTES / 2)],
] as const;
const PAIRS = [
  ['standard', { module: '#000000', background: '#ffffff' }],
  ['warm', { module: '#2a1e16', background: '#fde8d7' }],
] as const;

function hexField(page: Page, group: 'Module color' | 'Background color') {
  return page
    .getByRole('group', { name: group, exact: true })
    .getByRole('textbox', { name: 'Hex code' });
}

/** Applies a pair through the hex fields; the background goes first so no step makes them equal. */
async function applyPair(page: Page, { module, background }: ColourPair) {
  for (const [group, code] of [
    ['Background color', background],
    ['Module color', module],
  ] as const) {
    await hexField(page, group).fill(code);
    await hexField(page, group).press('Enter');
    await expect(hexField(page, group)).toHaveValue(code);
  }
}

for (const [contentName, content] of CONTENTS) {
  for (const [pairName, pair] of PAIRS) {
    const file = `${contentName}-${pairName}.png`;

    test(`AC-01: the square PNG equals the pre-step reference pixel for pixel: ${file}`, async ({
      page,
    }) => {
      await page.goto('./');
      await page.getByRole('textbox', { name: 'Text or link' }).fill(content);
      await expect(
        page.getByRole('img', { name: 'QR code for your text', exact: true }),
      ).toBeVisible();
      await applyPair(page, pair);

      const { bytes } = await download(page, 'PNG');

      if (UPDATE) {
        await mkdir(FIXTURES, { recursive: true });
        await writeFile(new URL(file, FIXTURES), bytes);
      }
      const actual = PNG.sync.read(bytes);
      const reference = PNG.sync.read(await readFile(new URL(file, FIXTURES)));
      expect([actual.width, actual.height]).toEqual([reference.width, reference.height]);
      expect(Buffer.compare(actual.data, reference.data), 'pixels differ from the reference').toBe(
        0,
      );
    });
  }
}
