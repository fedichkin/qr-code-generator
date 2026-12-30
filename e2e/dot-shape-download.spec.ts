/// <reference lib="dom" />
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
import {
  COLOUR_PROFILE_CHUNKS,
  download,
  inCornerEye,
  moduleMatrix,
  pixelColours,
  pngChunks,
  previewMarkup,
  shapeProbe,
  svgModules,
  type ColourPair,
} from './support/download';
import { openAccordion } from './support/accordion';
import {
  applyPair,
  chooseShape,
  contentField,
  showCurrent,
  type ShapeName,
} from './support/dot-shape';
import { SHAPES } from './support/dot-shape';
import { TOO_LONG } from './support/content';
import { decodeLikeCamera } from './support/decode';
import { eyeProbe } from './support/eyes';
import { SQUARE_REFERENCE } from './support/reference';

/*
 * dot-shape spec §5 AC-01, AC-03, AC-04 + §6 «Точність кольорів у файлах», «Відповідність файлу
 * прев'ю» (sad §10 QG-1). Against the production build.
 */

const LINK = 'https://example.com'; // 33 modules: 32 px per module in the PNG (even)
const ODD = 'x'.repeat(50); // version 4, 41 modules: 25 px per module in the PNG (odd)

const PAIRS: readonly [string, ColourPair, 'hex' | 'swap'][] = [
  ['standard', { module: '#000000', background: '#ffffff' }, 'hex'],
  ['pastel, light on light', { module: '#fbe1e1', background: '#fff6dc' }, 'hex'],
  ['inversion (Swap colors)', { module: '#ffffff', background: '#000000' }, 'swap'],
];

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

async function setPair(page: Page, pair: ColourPair, how: 'hex' | 'swap') {
  await openAccordion(page, 'Colors');
  if (how === 'swap') await page.getByRole('button', { name: 'Swap colors' }).click();
  else await applyPair(page, pair);
}

/** Pixel offsets of a module's centre: the centre pixel, or the central 2×2 for an even scale. */
function centreOffsets(scale: number): number[] {
  return scale % 2 === 1 ? [(scale - 1) / 2] : [scale / 2 - 1, scale / 2];
}

/** Largest per-channel distance of `pixel` from the segment between colours a and b. */
function segmentDeviation(pixel: number[], a: number[], b: number[]): number {
  const d = b.map((v, i) => v - a[i]!);
  const length = d.reduce((sum, v) => sum + v * v, 0);
  const t = Math.min(
    1,
    Math.max(0, d.reduce((sum, v, i) => sum + (pixel[i]! - a[i]!) * v, 0) / length),
  );
  return Math.max(...pixel.map((v, i) => Math.abs(v - (a[i]! + t * d[i]!))));
}

/** Each corner eye is solid: every pixel of the 7×7 frame and 3×3 pupil is exactly the module colour. */
function expectSolidEyes(bytes: Buffer, modules: number, pair: ColourPair) {
  const png = PNG.sync.read(bytes);
  const scale = png.width / modules;
  const module = rgb(pair.module).join();
  const background = rgb(pair.background).join();
  const wrong: string[] = [];
  for (let y = 0; y < modules; y++) {
    for (let x = 0; x < modules; x++) {
      if (!inCornerEye(modules, x, y)) continue;
      const far = modules - 4 - 7;
      const ex = x - (x >= far ? far : 4);
      const ey = y - (y >= far ? far : 4);
      const ring = ex === 0 || ex === 6 || ey === 0 || ey === 6;
      const pupil = ex >= 2 && ex <= 4 && ey >= 2 && ey <= 4;
      const expected = ring || pupil ? module : background;
      for (let py = y * scale; py < (y + 1) * scale; py++) {
        for (let px = x * scale; px < (x + 1) * scale; px++) {
          const i = (py * png.width + px) * 4;
          if ([...png.data.subarray(i, i + 3)].join() !== expected) wrong.push(`${x},${y}`);
        }
      }
    }
  }
  expect([...new Set(wrong)], 'eye cells with a pixel off their colour').toEqual([]);
}

/** The square eyes' control points at their exact colours (eye-style sad §8), in any raster. */
function expectSquareEyes(bytes: Buffer, modules: number, pair: ColourPair) {
  expect(eyeProbe(bytes, modules, { ...pair, pupil: pair.module }, 'square')).toEqual([]);
}

function expectShape(bytes: Buffer, modules: number, pair: ColourPair, shape: ShapeName) {
  const probes = shapeProbe(bytes, modules, pair);
  expect(probes.length).toBeGreaterThan(0);
  const corner = shape === 'Square' ? 'module' : 'background';
  const off = probes.filter(
    ({ corners, sides }) =>
      corners.some((paint) => paint !== corner) || sides.some((paint) => paint !== 'module'),
  );
  expect(
    off.map(({ x, y }) => `${x},${y}`),
    `modules not drawn as ${shape}`,
  ).toEqual([]);
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

for (const shape of SHAPES) {
  for (const [pairName, pair, how] of PAIRS) {
    test(`AC-04: preview, SVG and PNG share the square code's modules, drawn as ${shape}: ${pairName}`, async ({
      page,
    }) => {
      await showCurrent(page, LINK);
      await setPair(page, pair, how);
      const square = await svgModules(page, await previewMarkup(page), pair);

      await chooseShape(page, shape);
      const preview = await svgModules(page, await previewMarkup(page), pair);
      const svg = (await download(page, 'SVG')).bytes.toString('utf8');
      const file = await svgModules(page, svg, pair);
      const png = (await download(page, 'PNG')).bytes;

      // Square eyes in every case here: the whole matrix, eyes included, must match.
      expect(preview.matrix).toEqual(square.matrix);
      expect(file.matrix).toEqual(square.matrix);
      expect(moduleMatrix(png, square.modules, pair)).toEqual(square.matrix);

      expectShape(png, square.modules, pair, shape);
      expectShape(file.bytes, file.modules, pair, shape);
      expectShape(preview.bytes, preview.modules, pair, shape);
      expectSolidEyes(png, square.modules, pair);
      expectSquareEyes(file.bytes, file.modules, pair);
      expectSquareEyes(preview.bytes, preview.modules, pair);
    });
  }
}

for (const shape of ['Rounded', 'Circle'] as const) {
  for (const [label, content] of [
    ['even px per module', LINK],
    ['odd px per module', ODD],
  ] as const) {
    test(`AC-03: ${shape} files carry exactly the pair, smooth edges within 2, exact module centres (${label})`, async ({
      page,
    }) => {
      const pair = { module: '#2a1e16', background: '#fde8d7' };
      await showCurrent(page, content);
      await applyPair(page, pair);
      await chooseShape(page, shape);

      const svg = (await download(page, 'SVG')).bytes.toString('utf8');
      expect(new Set(svg.match(/fill="[^"]*"/g))).toEqual(
        new Set([`fill="${pair.module}"`, `fill="${pair.background}"`]),
      );
      expect((await decodeLikeCamera(page, { svg })).text).toBe(content);

      const bytes = (await download(page, 'PNG')).bytes;
      for (const chunk of COLOUR_PROFILE_CHUNKS) expect(pngChunks(bytes)).not.toContain(chunk);
      expect((await decodeLikeCamera(page, { png: bytes })).text).toBe(content);
      const png = PNG.sync.read(bytes);
      const modules = Number(/viewBox="0 0 (\d+) \1"/.exec(svg)![1]);
      const scale = png.width / modules;
      expect(Number.isInteger(scale)).toBe(true);
      if (content === ODD) expect(scale % 2).toBe(1);
      else expect(scale % 2).toBe(0);

      const a = rgb(pair.module);
      const b = rgb(pair.background);
      let worst = 0;
      for (let i = 0; i < png.data.length; i += 4) {
        worst = Math.max(worst, segmentDeviation([...png.data.subarray(i, i + 3)], a, b));
      }
      expect(
        worst,
        'largest deviation from the segment between the two colours',
      ).toBeLessThanOrEqual(2);
      expect(pixelColours(bytes).size).toBeGreaterThan(2); // the edges really are smoothed

      const matrix = moduleMatrix(bytes, modules, pair);
      const offsets = centreOffsets(scale);
      const wrongCentres: string[] = [];
      matrix.forEach((row, y) =>
        row.forEach((dark, x) => {
          const expected = (dark ? a : b).join();
          for (const oy of offsets) {
            for (const ox of offsets) {
              const i = ((y * scale + oy) * png.width + x * scale + ox) * 4;
              if ([...png.data.subarray(i, i + 3)].join() !== expected)
                wrongCentres.push(`${x},${y}`);
            }
          }
        }),
      );
      expect(wrongCentres, 'module centres off their exact colour').toEqual([]);
    });
  }
}

for (const [file, pair] of [
  ['link-standard.png', { module: '#000000', background: '#ffffff' }],
  ['link-warm.png', { module: '#2a1e16', background: '#fde8d7' }],
] as const) {
  test(`AC-01: Square after Circle gives the pre-step PNG pixel for pixel: ${file}`, async ({
    page,
  }) => {
    await showCurrent(page, LINK);
    await applyPair(page, pair);
    await chooseShape(page, 'Circle');
    await chooseShape(page, 'Square');

    const bytes = (await download(page, 'PNG')).bytes;

    expect([...pixelColours(bytes)].sort()).toEqual(
      [`${pair.module}ff`, `${pair.background}ff`].sort(),
    );
    const actual = PNG.sync.read(bytes);
    const reference = PNG.sync.read(await readFile(new URL(file, SQUARE_REFERENCE)));
    expect([actual.width, actual.height]).toEqual([reference.width, reference.height]);
    expect(Buffer.compare(actual.data, reference.data), 'pixels differ from the reference').toBe(0);
  });
}

test('AC-01: the example code and the outdated code are drawn in the chosen shape, still dimmed', async ({
  page,
}) => {
  await chooseShape(page, 'Circle');
  const demo = await previewMarkup(page, 'Example QR code');
  expect(demo).toMatch(/<path [^>]*shape-rendering="geometricPrecision" d="M[^"]*a\.5 \.5/);

  await showCurrent(page, LINK);
  await contentField(page).fill(TOO_LONG);
  const stale = page.getByRole('img', { name: 'Outdated QR code', exact: true });
  await expect(stale).toBeVisible();
  await chooseShape(page, 'Rounded');
  expect(await previewMarkup(page, 'Outdated QR code')).toMatch(
    /<path [^>]*shape-rendering="geometricPrecision" d="M[^"]*a\.25 \.25/,
  );
  const opacity = await stale.locator('svg').evaluate((svg) => {
    let el: Element | null = svg;
    let value = 1;
    while (el) {
      value *= Number(getComputedStyle(el).opacity);
      el = el.parentElement;
    }
    return value;
  });
  expect(opacity).toBeLessThan(1);
});

test('a PNG being prepared keeps the shape it was asked for when the shape changes meanwhile', async ({
  page,
}) => {
  await showCurrent(page, LINK);
  const pending = page.waitForEvent('download');

  // One task: the PNG starts from the square style, then Circle is chosen. The PNG waits for an
  // image load, so it cannot be ready before the change. (No held toBlob: holding would race the
  // 5 s PNG deadline on a loaded machine.)
  await page.getByRole('button', { name: 'Download PNG', exact: true }).evaluate((button) => {
    (button as HTMLButtonElement).click();
    document.querySelector<HTMLInputElement>('input[type="radio"][value="circle"]')!.click();
  });
  const bytes = await readFile(await (await pending).path());

  await openAccordion(page, 'Shapes');
  await expect(
    page.getByRole('group', { name: 'Dot shape' }).getByRole('radio', { name: 'Circle' }),
  ).toBeChecked();
  expect([...pixelColours(bytes)].sort()).toEqual(['#000000ff', '#ffffffff']);
  expectShape(bytes, 33, { module: '#000000', background: '#ffffff' }, 'Square');
});
