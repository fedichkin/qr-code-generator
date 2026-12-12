import { describe, expect, it } from 'vitest';
import { DOT_SHAPES, type DotShape } from '@/core/style';
import { dotRun, eyeFrame, eyePupil } from './shapes';

interface Arc {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
}

interface Subpath {
  readonly points: readonly (readonly [number, number])[];
  readonly arcs: readonly Arc[];
}

/**
 * Parses the subset of path syntax the dot geometry emits — absolute `M`, relative `h`, `v`, `a`
 * (circular, no rotation) and `z` — into subpaths, sampling every arc so bounds can be checked.
 */
function parse(d: string): Subpath[] {
  const tokens = d.match(/[MhvazZ]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const subpaths: { points: [number, number][]; arcs: Arc[] }[] = [];
  let i = 0;
  let x = 0;
  let y = 0;
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    const command = tokens[i++];
    if (command === 'M') {
      x = num();
      y = num();
      subpaths.push({ points: [[x, y]], arcs: [] });
    } else if (command === 'h') {
      x += num();
      subpaths.at(-1)!.points.push([x, y]);
    } else if (command === 'v') {
      y += num();
      subpaths.at(-1)!.points.push([x, y]);
    } else if (command === 'a') {
      const r = num();
      const ry = num();
      const rotation = num();
      const large = num();
      const sweep = num();
      const dx = num();
      const dy = num();
      expect(ry).toBe(r);
      expect(rotation).toBe(0);
      // Centre of a circular arc from (x, y) to (x+dx, y+dy) — SVG spec F.6.5 with rx = ry.
      const half = Math.hypot(dx, dy) / 2;
      const offset = Math.sqrt(Math.max(0, r * r - half * half));
      const sign = large === sweep ? -1 : 1;
      const mx = x + dx / 2;
      const my = y + dy / 2;
      const cx = mx + (sign * offset * -dy) / (2 * half);
      const cy = my + (sign * offset * dx) / (2 * half);
      const sub = subpaths.at(-1)!;
      sub.arcs.push({ cx, cy, r });
      const a0 = Math.atan2(y - cy, x - cx);
      let a1 = Math.atan2(y + dy - cy, x + dx - cx);
      if (sweep === 1 && a1 <= a0) a1 += 2 * Math.PI;
      if (sweep === 0 && a1 >= a0) a1 -= 2 * Math.PI;
      for (let k = 1; k <= 16; k++) {
        const angle = a0 + ((a1 - a0) * k) / 16;
        sub.points.push([cx + r * Math.cos(angle), cy + r * Math.sin(angle)]);
      }
      x += dx;
      y += dy;
    } else if (command === 'z' || command === 'Z') {
      const start = subpaths.at(-1)!.points[0]!;
      [x, y] = start;
    } else {
      throw new Error(`Unexpected token ${command}`);
    }
  }
  return subpaths;
}

const EPS = 1e-9;

describe('dotRun', () => {
  it('keeps the square run byte-for-byte as before the step', () => {
    expect(dotRun('square', 4, 5, 3)).toBe('M4 5h3v1h-3z');
  });

  it.each([
    ['rounded', 3],
    ['circle', 3],
    ['rounded', 1],
    ['circle', 1],
  ] as const)('draws one %s subpath per dark module of a run of %i', (shape, width) => {
    expect(parse(dotRun(shape, 4, 5, width))).toHaveLength(width);
  });

  it.each(DOT_SHAPES)('keeps every point of a %s inside its own cell', (shape: DotShape) => {
    const subpaths = parse(dotRun(shape, 7, 9, 4));
    const cells = shape === 'square' ? [[7, 11]] : [7, 8, 9, 10].map((x) => [x, x + 1]);

    subpaths.forEach((sub, index) => {
      const [left, right] = cells[index]!;
      for (const [px, py] of sub.points) {
        expect(px).toBeGreaterThanOrEqual(left! - EPS);
        expect(px).toBeLessThanOrEqual(right! + EPS);
        expect(py).toBeGreaterThanOrEqual(9 - EPS);
        expect(py).toBeLessThanOrEqual(10 + EPS);
      }
    });
  });

  it('draws a circle of diameter 1 centred in the cell', () => {
    const [sub] = parse(dotRun('circle', 7, 9, 1));

    expect(sub!.arcs.length).toBeGreaterThan(0);
    for (const arc of sub!.arcs) {
      expect(arc.r).toBe(0.5);
      expect(arc.cx).toBeCloseTo(7.5, 9);
      expect(arc.cy).toBeCloseTo(9.5, 9);
    }
    const xs = sub!.points.map(([px]) => px);
    const ys = sub!.points.map(([, py]) => py);
    expect(Math.min(...xs)).toBeCloseTo(7, 9);
    expect(Math.max(...xs)).toBeCloseTo(8, 9);
    expect(Math.min(...ys)).toBeCloseTo(9, 9);
    expect(Math.max(...ys)).toBeCloseTo(10, 9);
  });

  it('draws a rounded square over the whole cell with a corner radius of 0.25', () => {
    const [sub] = parse(dotRun('rounded', 7, 9, 1));

    expect(sub!.arcs).toHaveLength(4);
    const centres = sub!.arcs.map(({ cx, cy, r }) => {
      expect(r).toBe(0.25);
      return `${cx.toFixed(2)},${cy.toFixed(2)}`;
    });
    expect(new Set(centres)).toEqual(new Set(['7.25,9.25', '7.75,9.25', '7.75,9.75', '7.25,9.75']));
    const xs = sub!.points.map(([px]) => px);
    const ys = sub!.points.map(([, py]) => py);
    expect(Math.min(...xs)).toBeCloseTo(7, 9);
    expect(Math.max(...xs)).toBeCloseTo(8, 9);
    expect(Math.min(...ys)).toBeCloseTo(9, 9);
    expect(Math.max(...ys)).toBeCloseTo(10, 9);
  });

  it('never merges neighbouring non-square modules into one figure', () => {
    for (const shape of ['rounded', 'circle'] as const) {
      const starts = parse(dotRun(shape, 4, 4, 2)).map((sub) => sub.points[0]![0]);
      expect(starts[1]! - starts[0]!).toBeCloseTo(1, 9);
    }
  });
});

/** Signed area of an axis-aligned polygon written as `M x y` + `h`/`v` steps (positive = clockwise in SVG). */
function signedArea(d: string): number {
  const [, x0, y0, rest] = /^M(-?[\d.]+) (-?[\d.]+)(.*)z$/.exec(d)!;
  const points: [number, number][] = [[Number(x0), Number(y0)]];
  for (const [, command, value] of rest!.matchAll(/([hv])(-?[\d.]+)/g)) {
    const [x, y] = points.at(-1)!;
    points.push(command === 'h' ? [x + Number(value), y] : [x, y + Number(value)]);
  }
  let area = 0;
  points.forEach(([x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length]!;
    area += x * ny - nx * y;
  });
  return area / 2;
}

describe('eyeFrame', () => {
  it('draws a square frame as a 7×7 outer square and a 5×5 inner square at whole coordinates', () => {
    expect(eyeFrame('square', 4, 4)).toBe('M4 4h7v7h-7zM5 5v5h5v-5z');
    expect(eyeFrame('square', 18, 4)).toBe('M18 4h7v7h-7zM19 5v5h5v-5z');
  });

  it('winds the inner square against the outer one, so nonzero fill leaves it empty', () => {
    const [outer, inner] = eyeFrame('square', 4, 4).split(/(?=M)/).map(signedArea);

    expect(Math.abs(outer!)).toBe(49);
    expect(Math.abs(inner!)).toBe(25);
    expect(Math.sign(outer!)).toBe(-Math.sign(inner!));
  });
});

describe('eyePupil', () => {
  it('draws a square pupil as the 3×3 centre of the eye', () => {
    expect(eyePupil('square', 4, 4)).toBe('M6 6h3v3h-3z');
    expect(Math.abs(signedArea(eyePupil('square', 4, 4)))).toBe(9);
  });
});
