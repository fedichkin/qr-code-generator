import { expect, test } from '@playwright/test';
import { PNG } from 'pngjs';
import {
  eyeOrigins,
  eyeProbe,
  mixDeviation,
  withoutEyes,
  type EyeColours,
  type EyeShape,
} from './support/eyes';

/*
 * eye-style sad §8 «Тестовий харнес»: the control points tell the three frame shapes apart and the
 * mix check allows smoothing towards the background only — proven here on synthetic rasters drawn
 * from the geometry of sad §8, before any real file is checked with them.
 */

const MODULES = 29; // version 1 plus the quiet zone
const SHAPES: readonly EyeShape[] = ['square', 'rounded', 'circle'];

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

/** Whether (u, v) lies in a `size` square at (x, y) with corner radius r. */
function inRoundedSquare(u: number, v: number, x: number, y: number, size: number, r: number) {
  const cu = Math.min(Math.max(u, x + r), x + size - r);
  const cv = Math.min(Math.max(v, y + r), y + size - r);
  return Math.hypot(u - cu, v - cv) <= r;
}

function inFrame(shape: EyeShape, u: number, v: number): boolean {
  switch (shape) {
    case 'square':
      return inRoundedSquare(u, v, 0, 0, 7, 0) && !inRoundedSquare(u, v, 1, 1, 5, 0);
    case 'rounded':
      return inRoundedSquare(u, v, 0, 0, 7, 1.75) && !inRoundedSquare(u, v, 1, 1, 5, 0.75);
    case 'circle': {
      const d = Math.hypot(u - 3.5, v - 3.5);
      return d <= 3.5 && d >= 2.5;
    }
  }
}

function inPupil(shape: EyeShape, u: number, v: number): boolean {
  switch (shape) {
    case 'square':
      return inRoundedSquare(u, v, 2, 2, 3, 0);
    case 'rounded':
      return inRoundedSquare(u, v, 2, 2, 3, 0.75);
    case 'circle':
      return Math.hypot(u - 3.5, v - 3.5) <= 1.5;
  }
}

/** A synthetic code: background plus the three eyes in the given shapes, sampled per pixel centre. */
function eyesPng(frame: EyeShape, pupil: EyeShape, scale: number, colours: EyeColours): Buffer {
  const side = MODULES * scale;
  const png = new PNG({ width: side, height: side });
  const origins = eyeOrigins(MODULES);
  for (let py = 0; py < side; py++) {
    for (let px = 0; px < side; px++) {
      let colour = colours.background;
      for (const [ex, ey] of origins) {
        const u = (px + 0.5) / scale - ex;
        const v = (py + 0.5) / scale - ey;
        if (inFrame(frame, u, v)) colour = colours.module;
        else if (inPupil(pupil, u, v)) colour = colours.pupil;
      }
      png.data.set([...rgb(colour), 255], (py * side + px) * 4);
    }
  }
  return PNG.sync.write(png);
}

/** A 1×n strip of the given pixels, for the mix check. */
function stripPng(pixels: readonly number[][]): Buffer {
  const png = new PNG({ width: pixels.length, height: 1 });
  pixels.forEach((pixel, i) => png.data.set([...pixel, 255], i * 4));
  return PNG.sync.write(png);
}

const WARM: EyeColours = { module: '#2a1e16', background: '#fde8d7', pupil: '#c8553d' };

test.describe('eyeProbe', () => {
  for (const scale of [11, 12, 32]) {
    for (const frame of SHAPES) {
      test(`passes a ${frame} frame and tells it from the other two (${scale} px per module)`, () => {
        for (const pupil of SHAPES) {
          const bytes = eyesPng(frame, pupil, scale, WARM);

          expect(eyeProbe(bytes, MODULES, WARM, frame), `${frame} / ${pupil}`).toEqual([]);
          for (const other of SHAPES.filter((shape) => shape !== frame)) {
            expect(eyeProbe(bytes, MODULES, WARM, other).length, `as ${other}`).toBeGreaterThan(0);
          }
        }
      });
    }
  }

  test('the corner (0.25, 0.25) and the point (0.75, 0.75) are what tells the frames apart', () => {
    const probe = (drawn: EyeShape, expected: EyeShape) =>
      eyeProbe(eyesPng(drawn, 'square', 12, WARM), MODULES, WARM, expected).map((line) =>
        line.replace(/^eye \d /, ''),
      );

    expect(new Set(probe('rounded', 'square'))).toEqual(
      new Set(['(0.25, 0.25): expected module #2a1e16, got #fde8d7']),
    );
    expect(new Set(probe('circle', 'rounded'))).toEqual(
      new Set(['(0.75, 0.75): expected module #2a1e16, got #fde8d7']),
    );
  });

  test('checks every eye: one wrong eye is reported on its own', () => {
    const bytes = eyesPng('square', 'square', 12, WARM);
    const png = PNG.sync.read(bytes);
    const [ex, ey] = eyeOrigins(MODULES)[2]!;
    const i = (Math.floor((ey + 3.5) * 12) * png.width + Math.floor((ex + 3.5) * 12)) * 4;
    png.data.set([...rgb('#ffffff'), 255], i);

    expect(eyeProbe(PNG.sync.write(png), MODULES, WARM, 'square')).toEqual([
      'eye 2 (3.5, 3.5): expected pupil #c8553d, got #ffffff',
    ]);
  });

  test('reports a pupil drawn in the module colour when a custom pupil colour is expected', () => {
    const following = { ...WARM, pupil: WARM.module };
    const bytes = eyesPng('circle', 'rounded', 12, following);

    expect(eyeProbe(bytes, MODULES, following, 'circle')).toEqual([]);
    expect(eyeProbe(bytes, MODULES, WARM, 'circle')).toHaveLength(3);
  });

  test('works on an inversion, where the roles of the colours swap', () => {
    const inverted = { module: '#ffffff', background: '#000000', pupil: '#ffffff' };
    expect(
      eyeProbe(eyesPng('rounded', 'circle', 11, inverted), MODULES, inverted, 'rounded'),
    ).toEqual([]);
  });
});

test.describe('mixDeviation', () => {
  const [bg, module, pupil] = [WARM.background, WARM.module, WARM.pupil].map(rgb) as [
    number[],
    number[],
    number[],
  ];
  const mix = (a: number[], b: number[], t: number) =>
    a.map((v, i) => Math.round(v + (b[i]! - v) * t));

  test('is 0 for the three pure colours', () => {
    expect(mixDeviation(stripPng([bg, module, pupil]), WARM)).toBe(0);
  });

  test('accepts mixes of the background with the modules and with the pupil, within rounding', () => {
    const pixels = [0.1, 0.25, 0.5, 0.75, 0.9].flatMap((t) => [
      mix(bg, module, t),
      mix(bg, pupil, t),
    ]);
    expect(mixDeviation(stripPng(pixels), WARM)).toBeLessThanOrEqual(1);
  });

  test('flags a mix of the modules with the pupil, which never touch', () => {
    expect(mixDeviation(stripPng([mix(module, pupil, 0.5)]), WARM)).toBeGreaterThan(2);
  });

  test('measures a pixel 3 past the background, away from both figures, as 3', () => {
    // Both segments run from the background towards darker colours: +3 green leaves them both.
    const off = bg.map((v, i) => (i === 1 ? v + 3 : v));
    expect(mixDeviation(stripPng([off]), WARM)).toBe(3);
  });

  test('with a pupil that follows the modules, has one segment', () => {
    const following = { ...WARM, pupil: WARM.module };
    expect(mixDeviation(stripPng([mix(bg, module, 0.5)]), following)).toBeLessThanOrEqual(1);
    expect(mixDeviation(stripPng([mix(bg, pupil, 0.5)]), following)).toBeGreaterThan(2);
  });
});

test('withoutEyes clears the three 7×7 eyes and nothing else', () => {
  const full = Array.from({ length: MODULES }, () => Array<boolean>(MODULES).fill(true));
  const cleared = withoutEyes(full);

  expect(cleared.flat().filter((dark) => !dark)).toHaveLength(3 * 49);
  for (const [ex, ey] of eyeOrigins(MODULES)) {
    expect(cleared[ey]![ex]).toBe(false);
    expect(cleared[ey + 6]![ex + 6]).toBe(false);
  }
  expect(cleared[14]![14]).toBe(true);
  expect(cleared[3]![3]).toBe(true);
});
