/// <reference lib="dom" />
import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { TOO_LONG } from './support/content';
import { decodeLikeCamera } from './support/decode';
import { applyPair, chooseShape, showCurrent, type ShapeName } from './support/dot-shape';
import {
  COLOUR_PROFILE_CHUNKS,
  download,
  moduleMatrix,
  pixelColours,
  pngChunks,
  previewMarkup,
  svgModules,
  type ColourPair,
} from './support/download';
import {
  EYE_SHAPES,
  EYE_SHAPE_VALUE,
  applyPupil,
  chooseEyes,
  eyeOrigins,
  eyeProbe,
  mixDeviation,
  withoutEyes,
  type EyeColours,
  type EyeShape,
} from './support/eyes';

/*
 * eye-style spec §5 AC-08, AC-01 + §6 «Точність кольорів у файлах», «Відповідність файлу прев'ю»
 * (sad §10 QG-1, test-plan rows AC-08 / AC-01). Against the production build.
 */

const LINK = 'https://example.com'; // 33 modules: 32 px per module in the PNG
const PUPIL = '#c8553d';
const STANDARD: ColourPair = { module: '#000000', background: '#ffffff' };

const PAIRS: readonly [string, ColourPair, 'hex' | 'swap'][] = [
  ['standard', { module: '#000000', background: '#ffffff' }, 'hex'],
  ['pastel, light on light', { module: '#fbe1e1', background: '#fff6dc' }, 'hex'],
  ['inversion (Swap colors)', { module: '#ffffff', background: '#000000' }, 'swap'],
];

const COMBINATIONS = EYE_SHAPES.flatMap((frame) =>
  EYE_SHAPES.map((pupil) => [frame, pupil] as const),
);

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

/** The distinct `fill` values of an SVG, sorted. */
function fills(svg: string): string[] {
  return [...new Set(svg.match(/fill="#[0-9a-f]{6}"/g))].sort();
}

/**
 * Points inside the pupil cell (eye units) that tell the three pupil shapes apart with ≥ 3 px of
 * margin at 32 px per module: (2.1, 2.1) is painted only by the square, (2.3, 2.3) by the square
 * and the rounded square, never by the circle of diameter 3 (sad §8 «Геометрія очей»).
 */
const PUPIL_POINTS: Readonly<Record<EyeShape, readonly ['pupil' | 'background', string][]>> = {
  square: [
    ['pupil', '2.1'],
    ['pupil', '2.3'],
  ],
  rounded: [
    ['background', '2.1'],
    ['pupil', '2.3'],
  ],
  circle: [
    ['background', '2.1'],
    ['background', '2.3'],
  ],
};

/** Pupil-shape probe of every eye, each point told by the nearer of the pupil and background colours. */
function pupilShapeOff(bytes: Buffer, modules: number, colours: EyeColours, shape: EyeShape) {
  const png = PNG.sync.read(bytes);
  const scale = png.width / modules;
  const pupil = rgb(colours.pupil);
  const background = rgb(colours.background);
  const off: string[] = [];
  eyeOrigins(modules).forEach(([ex, ey], eye) => {
    for (const [expected, at] of PUPIL_POINTS[shape]) {
      const x = Math.floor((ex + Number(at)) * scale);
      const y = Math.floor((ey + Number(at)) * scale);
      const i = (y * png.width + x) * 4;
      const pixel = [...png.data.subarray(i, i + 3)];
      const d = (c: number[]) => Math.hypot(...pixel.map((v, k) => v - c[k]!));
      const paint = d(pupil) < d(background) ? 'pupil' : 'background';
      if (paint !== expected) off.push(`eye ${eye} (${at}, ${at}): ${paint}, not ${expected}`);
    }
  });
  return off;
}

async function setColours(page: Page, pair: ColourPair, how: 'hex' | 'swap', custom: boolean) {
  if (how === 'hex') await applyPair(page, pair);
  if (custom) await applyPupil(page, PUPIL);
  // Swap keeps a custom pupil that differs from the old module colour (AC-06).
  if (how === 'swap') await page.getByRole('button', { name: 'Swap colors' }).click();
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('AC-08: circle frame, rounded pupil, circle dots, custom pupil — both files show the preview eyes in exactly the applied colours', async ({
  page,
}) => {
  const colours: EyeColours = { module: '#2a1e16', background: '#fde8d7', pupil: PUPIL };
  await showCurrent(page, LINK);
  await applyPair(page, colours);
  await applyPupil(page, PUPIL);
  await chooseEyes(page, 'Circle', 'Rounded');
  await chooseShape(page, 'Circle');
  const preview = await previewMarkup(page);

  const svg = (await download(page, 'SVG')).bytes.toString('utf8');
  const { modules } = await svgModules(page, svg, colours);
  expect(svg.replace(/ width="\d+" height="\d+"/, '')).toBe(preview);
  expect(fills(svg)).toEqual(
    [`fill="${colours.background}"`, `fill="${colours.module}"`, `fill="${PUPIL}"`].sort(),
  );
  expect((await decodeLikeCamera(page, { svg })).text).toBe(LINK);

  const png = (await download(page, 'PNG')).bytes;
  for (const chunk of COLOUR_PROFILE_CHUNKS) expect(pngChunks(png)).not.toContain(chunk);
  expect(mixDeviation(png, colours), 'largest deviation from the two segments').toBeLessThanOrEqual(
    2,
  );
  expect(eyeProbe(png, modules, colours, 'circle', 0), 'eye control points').toEqual([]);
  expect(pupilShapeOff(png, modules, colours, 'rounded')).toEqual([]);
  expect((await decodeLikeCamera(page, { png })).text).toBe(LINK);
});

for (const [frameName, pupilName] of COMBINATIONS) {
  const frame = EYE_SHAPE_VALUE[frameName];
  const pupil = EYE_SHAPE_VALUE[pupilName];
  for (const [pairName, pair, how] of PAIRS) {
    for (const custom of [true, false]) {
      const pupilMode = custom ? 'custom pupil' : 'same as module color';
      test(`AC-08: ${frameName} frame × ${pupilName} pupil, ${pairName}, ${pupilMode}: preview, SVG and PNG agree`, async ({
        page,
      }) => {
        const colours: EyeColours = { ...pair, pupil: custom ? PUPIL : pair.module };
        await showCurrent(page, LINK);
        // The square-eye baseline is taken before any colour is applied: black on white.
        const square = await svgModules(page, await previewMarkup(page), STANDARD);
        await setColours(page, pair, how, custom);
        await chooseEyes(page, frameName, pupilName);

        const markup = await previewMarkup(page);
        const preview = await svgModules(page, markup, pair);
        const svg = (await download(page, 'SVG')).bytes.toString('utf8');
        const file = await svgModules(page, svg, pair);
        const png = (await download(page, 'PNG')).bytes;

        // The file is the preview; the matrix outside the eyes is the square-eye code's.
        expect(svg.replace(/ width="\d+" height="\d+"/, '')).toBe(markup);
        const expected = withoutEyes(square.matrix);
        expect(withoutEyes(preview.matrix)).toEqual(expected);
        expect(withoutEyes(file.matrix)).toEqual(expected);
        expect(withoutEyes(moduleMatrix(png, square.modules, pair))).toEqual(expected);

        // The eyes: control points (frame shape) and pupil-shape points, in all three rasters.
        for (const [name, bytes] of [
          ['preview', preview.bytes],
          ['SVG', file.bytes],
          ['PNG', png],
        ] as const) {
          expect(eyeProbe(bytes, square.modules, colours, frame), `${name} eyes`).toEqual([]);
          expect(pupilShapeOff(bytes, square.modules, colours, pupil), `${name} pupils`).toEqual(
            [],
          );
        }

        // Colours: three fill values with a custom pupil, two otherwise; PNG within the segments.
        expect(fills(svg)).toHaveLength(custom ? 3 : 2);
        expect(fills(svg)).toEqual(
          [...new Set([pair.module, pair.background, colours.pupil])]
            .map((c) => `fill="${c}"`)
            .sort(),
        );
        for (const chunk of COLOUR_PROFILE_CHUNKS) expect(pngChunks(png)).not.toContain(chunk);
        if (frame === 'square' && pupil === 'square') {
          // Every shape square: the strict step-4 rule — only the applied colours.
          expect([...pixelColours(png)].sort()).toEqual(
            [...new Set([pair.module, pair.background, colours.pupil])].map((c) => `${c}ff`).sort(),
          );
        } else {
          expect(mixDeviation(png, colours)).toBeLessThanOrEqual(2);
          expect(eyeProbe(png, square.modules, colours, frame, 0), 'exact control points').toEqual(
            [],
          );
        }
      });
    }
  }
}

for (const [dots, suffix] of [
  ['Square', ''],
  ['Rounded', '-rounded'],
  ['Circle', '-circle'],
] as const satisfies readonly (readonly [ShapeName, string])[]) {
  for (const [pairName, pair] of [
    ['standard', { module: '#000000', background: '#ffffff' }],
    ['warm', { module: '#2a1e16', background: '#fde8d7' }],
  ] as const) {
    const file = `link-${pairName}${suffix}.png`;
    test(`AC-01: square eyes after circle eyes give the pre-step PNG pixel for pixel: ${dots} dots, ${file}`, async ({
      page,
    }) => {
      await showCurrent(page, LINK);
      await applyPair(page, pair);
      if (dots !== 'Square') await chooseShape(page, dots);
      await chooseEyes(page, 'Circle', 'Circle');
      await chooseEyes(page, 'Square', 'Square');

      const bytes = (await download(page, 'PNG')).bytes;

      const actual = PNG.sync.read(bytes);
      const reference = PNG.sync.read(
        await readFile(new URL(`./fixtures/square-reference/${file}`, import.meta.url)),
      );
      expect([actual.width, actual.height]).toEqual([reference.width, reference.height]);
      expect(Buffer.compare(actual.data, reference.data), 'pixels differ from the reference').toBe(
        0,
      );
    });
  }
}

test('AC-01: the example code and the outdated code are drawn with the chosen eyes, still dimmed', async ({
  page,
}) => {
  await chooseEyes(page, 'Circle', 'Rounded');
  const demo = await previewMarkup(page, 'Example QR code');
  expect(demo).toMatch(/<path [^>]*shape-rendering="geometricPrecision" d="M[^"]*a3\.5 3\.5/);

  await showCurrent(page, LINK);
  await page.getByRole('textbox', { name: 'Text or link' }).fill(TOO_LONG);
  await expect(page.getByRole('img', { name: 'Outdated QR code', exact: true })).toBeVisible();
  await chooseEyes(page, 'Rounded', 'Circle');
  expect(await previewMarkup(page, 'Outdated QR code')).toMatch(
    /<path [^>]*shape-rendering="geometricPrecision" d="M[^"]*a1\.75 1\.75/,
  );
});
