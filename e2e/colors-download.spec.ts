/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
import {
  COLOUR_PROFILE_CHUNKS,
  decodePng,
  download,
  moduleMatrix,
  pixelColours,
  pngChunks,
  previewMarkup,
  rasterizeSvg,
  svgModules,
  type ColourPair,
} from './support/download';
import { eyeProbe, withoutEyes } from './support/eyes';

/*
 * qr-colors spec §5 AC-08 + §6 «Точність кольорів у файлах», «Відповідність файлу прев'ю»
 * (sad §10 QG-1): the files carry exactly the applied pair. Against the production build.
 */

const CONTENT = 'https://example.com';
const FORMAT = 'Enter 3 or 6 hex digits, with or without #, like #ff6633.';

function hexField(page: Page, group: 'Module color' | 'Background color') {
  return page
    .getByRole('group', { name: group, exact: true })
    .getByRole('textbox', { name: 'Hex code' });
}

async function showCurrent(page: Page) {
  await page.goto('./');
  await page.getByRole('textbox', { name: 'Text or link' }).fill(CONTENT);
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
}

/** Types a code into a group's hex field and finishes with Enter. */
async function typeColour(page: Page, group: 'Module color' | 'Background color', code: string) {
  await hexField(page, group).fill(code);
  await hexField(page, group).press('Enter');
}

/** Applies a pair through the hex fields; the background goes first so no step makes them equal. */
async function applyPair(page: Page, { module, background }: ColourPair) {
  await typeColour(page, 'Background color', background);
  await typeColour(page, 'Module color', module);
  await expect(hexField(page, 'Module color')).toHaveValue(module);
  await expect(hexField(page, 'Background color')).toHaveValue(background);
}

/** Every colour value written in an SVG file. */
function svgColours(svg: string): string[] {
  return [...new Set(svg.match(/#[0-9a-f]{3,8}\b/gi) ?? [])].map((c) => c.toLowerCase()).sort();
}

function cornerPixel(bytes: Buffer): string {
  const { data } = PNG.sync.read(bytes);
  return '#' + [...data.subarray(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('');
}

test('AC-08: both files carry exactly the applied pair, quiet zone included, and scan to the content', async ({
  page,
}) => {
  const pair = { module: '#2a1e16', background: '#fde8d7' };
  await showCurrent(page);
  await applyPair(page, pair);

  const svg = (await download(page, 'SVG')).bytes.toString('utf8');
  expect(svgColours(svg)).toEqual([pair.module, pair.background].sort());
  const raster = await rasterizeSvg(page, svg);
  expect(cornerPixel(raster)).toBe(pair.background);
  expect(decodePng(raster)?.text).toBe(CONTENT);

  const png = (await download(page, 'PNG')).bytes;
  expect([...pixelColours(png)].sort()).toEqual(
    [`${pair.module}ff`, `${pair.background}ff`].sort(),
  );
  expect(cornerPixel(png)).toBe(pair.background);
  expect(decodePng(png)?.text).toBe(CONTENT);
  expect(pngChunks(png)).toContain('IDAT');
  for (const chunk of COLOUR_PROFILE_CHUNKS) expect(pngChunks(png)).not.toContain(chunk);
});

for (const [name, pair, swap] of [
  ['standard', { module: '#000000', background: '#ffffff' }, false],
  ['pastel, light on light', { module: '#fbe1e1', background: '#fff6dc' }, false],
  [
    'inversion (Swap colors from the standard pair)',
    { module: '#ffffff', background: '#000000' },
    true,
  ],
] as const) {
  test(`file matches the preview with 0 differing modules: ${name}`, async ({ page }) => {
    await showCurrent(page);
    if (swap) await page.getByRole('button', { name: 'Swap colors' }).click();
    else await applyPair(page, pair);
    await expect(hexField(page, 'Module color')).toHaveValue(pair.module);
    const preview = await svgModules(page, await previewMarkup(page), pair);

    const svg = (await download(page, 'SVG')).bytes.toString('utf8');
    expect(svgColours(svg)).toEqual([pair.module, pair.background].sort());
    // Eye modules are left out of the matrix and checked by their control points (eye-style sad §8).
    const eyes = { ...pair, pupil: pair.module };
    const file = await svgModules(page, svg, pair);
    expect(withoutEyes(file.matrix)).toEqual(withoutEyes(preview.matrix));
    expect(eyeProbe(file.bytes, file.modules, eyes, 'square')).toEqual([]);

    const png = (await download(page, 'PNG')).bytes;
    expect([...pixelColours(png)].sort()).toEqual(
      [`${pair.module}ff`, `${pair.background}ff`].sort(),
    );
    expect(withoutEyes(moduleMatrix(png, preview.modules, pair))).toEqual(
      withoutEyes(preview.matrix),
    );
    expect(eyeProbe(png, preview.modules, eyes, 'square')).toEqual([]);
    for (const chunk of COLOUR_PROFILE_CHUNKS) expect(pngChunks(png)).not.toContain(chunk);
  });
}

test('AC-08: with a format explanation next to a field, both files carry the last applied pair', async ({
  page,
}) => {
  const pair = { module: '#7a1f2b', background: '#e3eedb' };
  await showCurrent(page);
  await applyPair(page, pair);
  await typeColour(page, 'Background color', 'orange');
  const slot = page.locator(
    `[id="${await hexField(page, 'Background color').getAttribute('aria-describedby')}"]`,
  );
  await expect(slot).toHaveText(FORMAT);

  const svg = (await download(page, 'SVG')).bytes.toString('utf8');
  expect(svgColours(svg)).toEqual([pair.module, pair.background].sort());
  const png = (await download(page, 'PNG')).bytes;
  expect([...pixelColours(png)].sort()).toEqual(
    [`${pair.module}ff`, `${pair.background}ff`].sort(),
  );
  await expect(hexField(page, 'Background color')).toHaveValue('orange');
});
