/// <reference lib="dom" />
import { devices, expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { MAX_CONTENT_BYTES, TOO_LONG } from './support/content';
import {
  decodePng,
  download,
  holdPng,
  moduleMatrix,
  pixelColours,
  previewMarkup,
  rasterizeSvg,
  releasePng,
  statusLine,
  svgModules,
} from './support/download';
import { eyeProbe, withoutEyes } from './support/eyes';

/** A synthetic n×n-module PNG (`scale` px per module) painting `matrix` in two known colours. */
function paintedPng(matrix: boolean[][], scale: number, module: string, background: string) {
  const n = matrix.length;
  const png = new PNG({ width: n * scale, height: n * scale });
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  for (let y = 0; y < n * scale; y++) {
    for (let x = 0; x < n * scale; x++) {
      const [r, g, b] = rgb(
        matrix[Math.floor(y / scale)]![Math.floor(x / scale)] ? module : background,
      );
      png.data.set([r!, g!, b!, 255], (y * n * scale + x) * 4);
    }
  }
  return PNG.sync.write(png);
}

// qr-colors spec §6 «Відповідність файлу прев'ю», sad §11 R6: modules are told by the applied colours.
test.describe('moduleMatrix', () => {
  const matrix = [
    [true, false, true],
    [false, true, false],
    [true, true, false],
  ];

  for (const [name, module, background] of [
    ['standard', '#000000', '#ffffff'],
    ['inversion', '#ffffff', '#000000'],
    ['pastel, light on light', '#fcd5b5', '#fff6dc'],
    ['dark background, darker modules', '#2a1e16', '#4a5a1c'],
  ] as const) {
    test(`classifies modules by the known colours: ${name}`, () => {
      const bytes = paintedPng(matrix, 4, module, background);
      expect(moduleMatrix(bytes, 3, { module, background })).toEqual(matrix);
    });
  }

  test('defaults to black modules on white', () => {
    expect(moduleMatrix(paintedPng(matrix, 4, '#000000', '#ffffff'), 3)).toEqual(matrix);
  });
});

/*
 * spec §5 AC-01, AC-02, AC-05, AC-07 + §6 NFR «Чіткість PNG», «Відповідність файлу прев'ю»,
 * «Читабельність завантажених файлів» (sad §10 QG-1). Against the production build.
 */

const MAX_LENGTH = 'ж'.repeat(MAX_CONTENT_BYTES / 2); // 2 bytes each: exactly the limit
const SAMPLES: [string, string][] = [
  ['a Latin link', 'https://example.dev/portfolio?ref=qr'],
  ['Cyrillic', 'Привіт, світ'],
  ['emoji', '🎉🚀 party 🥳'],
  ['a trailing space', 'Привіт, світ 👋 '],
  ['the maximum length (504 bytes)', MAX_LENGTH],
];

/** The export rule of feature ADR-0003, written out independently of `src`. */
function expectedSide(modules: number) {
  return Math.ceil(1024 / modules) * modules;
}

function field(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

async function showCurrent(page: Page, content: string) {
  await field(page).fill(content);
  await expect(field(page)).toHaveValue(content);
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('AC-01: the SVG file is qr-code.svg, an exact copy of the preview at a declared size, and decodes', async ({
  page,
}) => {
  await showCurrent(page, 'https://example.com');
  const preview = await previewMarkup(page);

  const { download: file, bytes } = await download(page, 'SVG');
  const svg = bytes.toString('utf8');

  expect(file.suggestedFilename()).toBe('qr-code.svg');
  const { modules, matrix } = await svgModules(page, svg);
  const side = expectedSide(modules);
  expect(svg).toContain(`width="${side}" height="${side}"`);
  expect(svg.replace(` width="${side}" height="${side}"`, '')).toBe(preview);
  // Eye modules are left out of the matrix and checked by their control points (eye-style sad §8).
  const fromPreview = await svgModules(page, preview);
  expect(withoutEyes(matrix)).toEqual(withoutEyes(fromPreview.matrix));
  const { bytes: fileRaster } = await svgModules(page, svg);
  expect(
    eyeProbe(
      fileRaster,
      modules,
      { module: '#000000', background: '#ffffff', pupil: '#000000' },
      'square',
    ),
  ).toEqual([]);

  const raster = await rasterizeSvg(page, svg);
  expect(decodePng(raster)?.text).toBe('https://example.com');
  await expect(await statusLine(page)).toHaveText('SVG download started.');
});

test('AC-02: the PNG file is a crisp qr-code.png of at least 1024 px with 0 modules off the preview', async ({
  page,
}) => {
  await showCurrent(page, 'https://example.com');
  const preview = await svgModules(page, await previewMarkup(page));

  const { download: file, bytes } = await download(page, 'PNG');

  expect(file.suggestedFilename()).toBe('qr-code.png');
  const { width, height } = (await import('pngjs')).PNG.sync.read(bytes);
  expect(width).toBe(height);
  expect(width).toBeGreaterThanOrEqual(1024);
  expect(width % preview.modules).toBe(0);
  expect(width).toBe(expectedSide(preview.modules));
  expect([...pixelColours(bytes)].sort()).toEqual(['#000000ff', '#ffffffff']);
  expect(withoutEyes(moduleMatrix(bytes, preview.modules))).toEqual(withoutEyes(preview.matrix));
  expect(
    eyeProbe(
      bytes,
      preview.modules,
      { module: '#000000', background: '#ffffff', pupil: '#000000' },
      'square',
    ),
  ).toEqual([]);
  expect(decodePng(bytes)?.text).toBe('https://example.com');
  await expect(await statusLine(page)).toHaveText('PNG download started.');
});

test('the 504-byte sample makes a 1116 px PNG at 12 px per module', async ({ page }) => {
  await showCurrent(page, MAX_LENGTH);

  const { bytes } = await download(page, 'PNG');

  const { width } = (await import('pngjs')).PNG.sync.read(bytes);
  expect(width).toBe(1116);
  expect((await svgModules(page, await previewMarkup(page))).modules).toBe(93);
});

for (const [label, content] of SAMPLES) {
  test(`decodes 5 samples × 2 formats: ${label}`, async ({ page }) => {
    await showCurrent(page, content);
    const expectedBytes = Array.from(new TextEncoder().encode(content));

    const png = decodePng((await download(page, 'PNG')).bytes);
    const svg = decodePng(await rasterizeSvg(page, (await download(page, 'SVG')).bytes.toString()));

    for (const decoded of [png, svg]) {
      expect(decoded, 'the code was not recognised').not.toBeNull();
      expect(decoded!.text).toBe(content);
      expect(decoded!.bytes).toEqual(expectedBytes);
    }
  });
}

test('a second SVG download gives a second file with the same suggested name', async ({ page }) => {
  await showCurrent(page, 'https://example.com');

  const first = await download(page, 'SVG');
  const second = await download(page, 'SVG');

  expect(second.download.suggestedFilename()).toBe(first.download.suggestedFilename());
  expect(second.bytes.equals(first.bytes)).toBe(true);
});

test.describe('AC-05: the PNG encodes the content as it was at the click', () => {
  const CONTENT = 'Привіт 👋 ';

  test.beforeEach(async ({ page }) => {
    // Hold every PNG until the content has changed, so the race does not depend on timing.
    await holdPng(page);
    await page.goto('./');
    await showCurrent(page, CONTENT);
  });

  for (const [change, next, line] of [
    ['typing more', `${CONTENT}and more`, 'PNG download started.'],
    ['making it too long', TOO_LONG, 'Shorten the text to download your code.'],
  ] as const) {
    test(`after ${change} during preparation`, async ({ page }) => {
      const pending = download(page, 'PNG');
      await expect(page.getByRole('button', { name: 'Download PNG' })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
      await field(page).fill(next);
      await expect(field(page)).toHaveValue(next);
      await releasePng(page);

      const { bytes } = await pending;

      expect(decodePng(bytes)?.text).toBe(CONTENT);
      await expect(await statusLine(page)).toHaveText(line);
    });
  }
});

test.describe('AC-07: on a phone (Pixel 7) a tap downloads each format and confirms it', () => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { defaultBrowserType, ...pixel7 } = devices['Pixel 7'];
  test.use(pixel7);

  for (const format of ['SVG', 'PNG'] as const) {
    test(`Download ${format}`, async ({ page }) => {
      await showCurrent(page, 'https://example.com');

      const { download: file, bytes } = await download(page, format, 'tap');

      expect(file.suggestedFilename()).toBe(`qr-code.${format.toLowerCase()}`);
      expect(bytes.length).toBeGreaterThan(0);
      await expect(await statusLine(page)).toHaveText(`${format} download started.`);
    });
  }
});
