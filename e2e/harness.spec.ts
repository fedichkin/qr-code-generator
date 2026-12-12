/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { PNG } from 'pngjs';
import { shapeProbe, svgModules } from './support/download';

/*
 * dot-shape sad §8 «Тестовий харнес»: modules are told by pixels, not by parsing path strings, so
 * the harness works for every dot shape and for eyes drawn as whole figures (ADR-0002).
 */

type Figure = 'square' | 'circle' | 'rounded';

/** A synthetic n×n-module PNG painting every dark module as `figure`, sampled per pixel centre. */
function figurePng(matrix: boolean[][], scale: number, figure: Figure, colours: [string, string]) {
  const n = matrix.length;
  const png = new PNG({ width: n * scale, height: n * scale });
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const inside = (u: number, v: number) => {
    if (figure === 'square') return true;
    if (figure === 'circle') return Math.hypot(u - 0.5, v - 0.5) <= 0.5;
    const cu = Math.min(Math.max(u, 0.25), 0.75);
    const cv = Math.min(Math.max(v, 0.25), 0.75);
    return Math.hypot(u - cu, v - cv) <= 0.25;
  };
  for (let y = 0; y < n * scale; y++) {
    for (let x = 0; x < n * scale; x++) {
      const column = Math.floor(x / scale);
      const row = Math.floor(y / scale);
      const u = (x + 0.5) / scale - column;
      const v = (y + 0.5) / scale - row;
      const dark = matrix[row]![column] && inside(u, v);
      const [r, g, b] = rgb(dark ? colours[0] : colours[1]);
      png.data.set([r!, g!, b!, 255], (y * n * scale + x) * 4);
    }
  }
  return PNG.sync.write(png);
}

/** A 29-module matrix (version 1 plus the quiet zone) with dark modules inside and outside eyes. */
function sampleMatrix(): boolean[][] {
  const n = 29;
  const matrix = Array.from({ length: n }, () => Array<boolean>(n).fill(false));
  for (let i = 0; i < 7; i++) matrix[4]![4 + i] = true; // top edge of the top-left eye
  matrix[14]![14] = true;
  matrix[14]![15] = true;
  matrix[20]![12] = true;
  return matrix;
}

test.describe('shapeProbe', () => {
  const colours = { module: '#2a1e16', background: '#fde8d7' };

  for (const scale of [11, 12, 32]) {
    test(`a square has module-coloured corners and sides (${scale} px per module)`, () => {
      const bytes = figurePng(sampleMatrix(), scale, 'square', [
        colours.module,
        colours.background,
      ]);
      const probes = shapeProbe(bytes, 29, colours);

      expect(probes.map(({ x, y }) => `${x},${y}`)).toEqual(['14,14', '15,14', '12,20']);
      for (const probe of probes) {
        expect(probe.corners).toEqual(['module', 'module', 'module', 'module']);
        expect(probe.sides).toEqual(['module', 'module', 'module', 'module']);
      }
    });

    for (const figure of ['circle', 'rounded'] as const) {
      test(`a ${figure} has background corners and module sides (${scale} px per module)`, () => {
        const bytes = figurePng(sampleMatrix(), scale, figure, [
          colours.module,
          colours.background,
        ]);
        const probes = shapeProbe(bytes, 29, colours);

        expect(probes).toHaveLength(3);
        for (const probe of probes) {
          expect(probe.corners).toEqual(['background', 'background', 'background', 'background']);
          expect(probe.sides).toEqual(['module', 'module', 'module', 'module']);
        }
      });
    }
  }
});

test('svgModules rasterises an SVG at a whole number of pixels per module', async ({ page }) => {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3 3" shape-rendering="crispEdges">' +
    '<rect width="3" height="3" fill="#fde8d7"/>' +
    '<path fill="#2a1e16" d="M0 0h1v1h-1zM1 2.5a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0z"/></svg>';

  const { modules, matrix, scale, bytes } = await svgModules(page, svg, {
    module: '#2a1e16',
    background: '#fde8d7',
  });

  expect(modules).toBe(3);
  expect(Number.isInteger(scale)).toBe(true);
  expect(PNG.sync.read(bytes).width).toBe(3 * scale);
  expect(matrix).toEqual([
    [true, false, false],
    [false, false, false],
    [false, true, false],
  ]);
});
