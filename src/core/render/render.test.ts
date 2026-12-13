import { describe, expect, it } from 'vitest';
import { encodeContent, type QrCode } from '@/core/qr';
import {
  DEFAULT_STYLE,
  DOT_SHAPES,
  EYE_FRAME_SHAPES,
  EYE_PUPIL_SHAPES,
  isHexColor,
  type StyleSettings,
} from '@/core/style';
import { renderSvg } from './index';
import { eyeFrame, eyePupil } from './shapes';

function encoded(content: string): QrCode {
  const result = encodeContent(content);
  if (!result.ok) throw new Error('fixture content must fit');
  return result.value;
}

function color(value: string) {
  if (!isHexColor(value)) throw new Error(value);
  return value;
}

interface Layer {
  readonly fill: string;
  readonly attributes: string;
  readonly d: string;
}

/** The `<path>` elements of an SVG in markup order. */
function layers(svg: string): Layer[] {
  return [...svg.matchAll(/<path ([^>]*?)d="([^"]+)"\/>/g)].map(([, attributes, d]) => ({
    fill: /fill="([^"]+)"/.exec(attributes!)![1]!,
    attributes: attributes!.trim(),
    d: d!,
  }));
}

/**
 * Every cell `d` paints, as "x,y". A subpath with arcs is one dot figure inside the cell its start
 * point lies in; subpaths of `h`/`v` steps are polygons filled by the nonzero rule, so a frame's
 * inner square, wound the other way, stays empty.
 */
function paintedCells(d: string): Set<string> {
  const cells = new Set<string>();
  const polygons: [number, number][][] = [];
  for (const sub of d.split(/(?=M)/)) {
    const [, sx, sy] = /^M(-?[\d.]+) (-?[\d.]+)/.exec(sub)!;
    if (sub.includes('a')) {
      cells.add(`${Math.floor(Number(sx))},${Math.floor(Number(sy))}`);
      continue;
    }
    const points: [number, number][] = [[Number(sx), Number(sy)]];
    for (const [, command, value] of sub.matchAll(/([hv])(-?[\d.]+)/g)) {
      const [x, y] = points.at(-1)!;
      points.push(command === 'h' ? [x + Number(value), y] : [x, y + Number(value)]);
    }
    polygons.push(points);
  }
  if (polygons.length === 0) return cells;
  const all = polygons.flat();
  const [minX, maxX] = [Math.min(...all.map(([x]) => x)), Math.max(...all.map(([x]) => x))];
  const [minY, maxY] = [Math.min(...all.map(([, y]) => y)), Math.max(...all.map(([, y]) => y))];
  for (let y = minY; y < maxY; y++) {
    for (let x = minX; x < maxX; x++) {
      if (winding(polygons, x + 0.5, y + 0.5) !== 0) cells.add(`${x},${y}`);
    }
  }
  return cells;
}

/** Nonzero winding number of the point (px, py) over closed axis-aligned polygons. */
function winding(polygons: [number, number][][], px: number, py: number): number {
  let total = 0;
  for (const points of polygons) {
    points.forEach(([x, y1], i) => {
      const [, y2] = points[(i + 1) % points.length]!;
      // Only vertical edges cross a horizontal ray to the right of the point.
      if (x <= px) return;
      if (y1 <= py && y2 > py) total += 1;
      else if (y2 <= py && y1 > py) total -= 1;
    });
  }
  return total;
}

/** Dark modules of the matrix as "x,y" in SVG coordinates (quiet zone of 4), optionally by type. */
function darkCells(code: QrCode, keep: (finder: boolean) => boolean = () => true): Set<string> {
  const cells = new Set<string>();
  code.modules.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (dark && keep(code.types[y]![x] === 'finder')) cells.add(`${x + 4},${y + 4}`);
    }),
  );
  return cells;
}

function union(...sets: Set<string>[]): Set<string> {
  return new Set(sets.flatMap((set) => [...set]));
}

const VERSIONS = [
  [1, 'a'.repeat(10)],
  [7, 'a'.repeat(110)],
  [17, 'a'.repeat(504)],
] as const;

describe('renderSvg', () => {
  it('draws background, dots, frames and pupils in that order, in the applied colours', () => {
    const svg = renderSvg(encoded('https://example.com'), DEFAULT_STYLE);

    expect(svg).toMatch(
      /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 33 33" shape-rendering="crispEdges" aria-hidden="true"><rect width="33" height="33" fill="#ffffff"\/><path /,
    );
    expect(layers(svg).map(({ fill }) => fill)).toEqual(['#000000', '#000000', '#000000']);
    expect(svg.endsWith('"/></svg>')).toBe(true);
  });

  it('draws the three eyes as whole square figures at the fixed corners', () => {
    const code = encoded('https://example.com');
    const far = code.size - 7 + 4;
    const [, frames, pupils] = layers(renderSvg(code, DEFAULT_STYLE));

    expect(frames!.d).toBe(
      `M4 4h7v7h-7zM5 5v5h5v-5zM${far} 4h7v7h-7zM${far + 1} 5v5h5v-5zM4 ${far}h7v7h-7zM5 ${far + 1}v5h5v-5z`,
    );
    expect(pupils!.d).toBe(`M6 6h3v3h-3zM${far + 2} 6h3v3h-3zM6 ${far + 2}h3v3h-3z`);
  });

  for (const [version, content] of VERSIONS) {
    for (const shape of DOT_SHAPES) {
      it(`paints exactly the dark modules, eyes as frames ∪ pupils: version ${version}, ${shape}`, () => {
        const code = encoded(content);
        expect(code.version).toBe(version);
        const [dots, frames, pupils] = layers(
          renderSvg(code, { ...DEFAULT_STYLE, dotShape: shape }),
        ).map(({ d }) => paintedCells(d));

        expect(union(dots!, frames!, pupils!)).toEqual(darkCells(code));
        expect(union(frames!, pupils!)).toEqual(darkCells(code, (finder) => finder));
        expect(dots).toEqual(darkCells(code, (finder) => !finder));
        expect([...frames!].some((cell) => pupils!.has(cell))).toBe(false);
      });
    }
  }

  it('draws the alignment squares with the dot shape, not as eyes', () => {
    const code = encoded(VERSIONS[1][1]);
    const [dots] = layers(renderSvg(code, { ...DEFAULT_STYLE, dotShape: 'circle' }));
    const alignment = new Set<string>();
    code.modules.forEach((row, y) =>
      row.forEach((dark, x) => {
        if (dark && code.types[y]![x] === 'alignment') alignment.add(`${x + 4},${y + 4}`);
      }),
    );

    expect(alignment.size).toBeGreaterThan(0);
    expect([...alignment].every((cell) => paintedCells(dots!.d).has(cell))).toBe(true);
  });

  it('keeps a quiet zone of 4 modules on every side (spec §6)', () => {
    const code = encoded('https://example.com');
    const svg = renderSvg(code, DEFAULT_STYLE);
    const cells = [...union(...layers(svg).map(({ d }) => paintedCells(d)))].map(
      (cell) => cell.split(',').map(Number) as [number, number],
    );
    const n = code.size + 8;

    expect(svg).toContain(`viewBox="0 0 ${n} ${n}"`);
    expect(svg).toContain(`<rect width="${n}" height="${n}" fill="#ffffff"/>`);
    expect(Math.min(...cells.map(([x]) => x))).toBe(4);
    expect(Math.min(...cells.map(([, y]) => y))).toBe(4);
    expect(Math.max(...cells.map(([x]) => x))).toBe(n - 5);
    expect(Math.max(...cells.map(([, y]) => y))).toBe(n - 5);
  });

  it('is deterministic for the same code and style', () => {
    const code = encoded('same');

    expect(renderSvg(code, DEFAULT_STYLE)).toBe(renderSvg(code, DEFAULT_STYLE));
  });

  it('sets no pixel size: the page sizes it with CSS through the viewBox', () => {
    const svg = renderSvg(encoded('x'), DEFAULT_STYLE);

    expect(svg).not.toMatch(/<svg[^>]* (width|height)=/);
  });

  for (const shape of DOT_SHAPES) {
    it(`uses only presentation attributes and never embeds the content: ${shape} (ADR-0006, ADR-0008)`, () => {
      const content = '<script>alert(1)</script>" onload="x';
      const svg = renderSvg(encoded(content), { ...DEFAULT_STYLE, dotShape: shape });

      expect(svg).not.toMatch(/style=|<script|\son\w+=/i);
      expect(svg).not.toContain('alert');
      expect(svg.replace(/#[0-9a-f]{6}|http:\/\/www\.w3\.org\/2000\/svg/gi, '')).toMatch(
        /^[<>/="\s\w.-]+$/,
      );
    });
  }

  it('applies moduleColor to dots and frames and backgroundColor to the rect', () => {
    const style: StyleSettings = {
      ...DEFAULT_STYLE,
      moduleColor: color('#3d322b'),
      backgroundColor: color('#fdf8f3'),
    };
    const svg = renderSvg(encoded('colours'), style);

    expect(svg).toMatch(/<rect width="\d+" height="\d+" fill="#fdf8f3"\/>/);
    expect(layers(svg).map(({ fill }) => fill)).toEqual(['#3d322b', '#3d322b', '#3d322b']);
  });

  it('keeps the pupils in their own path in moduleColor when eyePupilColor is null', () => {
    const svg = renderSvg(encoded('pupils'), DEFAULT_STYLE);

    expect(layers(svg)).toHaveLength(3);
    expect(layers(svg)[2]!.fill).toBe(DEFAULT_STYLE.moduleColor);
  });

  it('draws the 3×3 eye pupils in eyePupilColor when it is set', () => {
    const code = encoded('pupils');
    const svg = renderSvg(code, { ...DEFAULT_STYLE, eyePupilColor: color('#e8936b') });
    const [dots, frames, pupils] = layers(svg);
    const s = code.size;
    const expected = new Set<string>();
    for (const [cx, cy] of [
      [3, 3],
      [s - 4, 3],
      [3, s - 4],
    ] as const) {
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) expected.add(`${cx + dx + 4},${cy + dy + 4}`);
    }

    expect([dots!.fill, frames!.fill, pupils!.fill]).toEqual(['#000000', '#000000', '#e8936b']);
    expect(paintedCells(pupils!.d)).toEqual(expected);
  });
});

describe('renderSvg anti-aliasing (dot-shape ADR-0003)', () => {
  const code = encoded('https://example.com/anti-aliasing');

  for (const shape of DOT_SHAPES) {
    const smooth = shape !== 'square';

    it(`${smooth ? 'smooths only the dot path' : 'keeps every path crisp'}: ${shape}`, () => {
      const svg = renderSvg(code, { ...DEFAULT_STYLE, dotShape: shape });
      const [dots, frames, pupils] = layers(svg);

      expect(svg).toMatch(/^<svg [^>]*shape-rendering="crispEdges"/);
      expect(dots!.attributes).toBe(
        smooth ? 'fill="#000000" shape-rendering="geometricPrecision"' : 'fill="#000000"',
      );
      expect(frames!.attributes).toBe('fill="#000000"');
      expect(pupils!.attributes).toBe('fill="#000000"');
      expect(svg.match(/geometricPrecision/g) ?? []).toHaveLength(smooth ? 1 : 0);
    });

    it(`writes exactly two fill values, the module and background colours: ${shape}`, () => {
      const style: StyleSettings = {
        ...DEFAULT_STYLE,
        dotShape: shape,
        moduleColor: color('#2a1e16'),
        backgroundColor: color('#fde8d7'),
      };
      const svg = renderSvg(code, style);

      expect(new Set(svg.match(/fill="[^"]*"/g))).toEqual(
        new Set(['fill="#2a1e16"', 'fill="#fde8d7"']),
      );
      expect(svg).not.toMatch(/style=/i);
    });
  }
});

describe('renderSvg with a declared size (ADR-0003)', () => {
  it('adds width and height in pixels and keeps the viewBox and the markup unchanged', () => {
    const real = encoded('https://example.com');
    const plain = renderSvg(real, DEFAULT_STYLE);
    const n = real.size + 8;
    const sized = renderSvg(real, DEFAULT_STYLE, { size: 1056 });

    expect(sized).toContain(
      `<svg xmlns="http://www.w3.org/2000/svg" width="1056" height="1056" viewBox="0 0 ${n} ${n}"`,
    );
    expect(sized.replace(' width="1056" height="1056"', '')).toBe(plain);
  });

  it('renders the same markup without options or with empty options', () => {
    const code = encoded('https://example.com');

    expect(renderSvg(code, DEFAULT_STYLE, {})).toBe(renderSvg(code, DEFAULT_STYLE));
  });
});

describe('renderSvg with eye shapes (eye-style sad §8)', () => {
  const combinations = EYE_FRAME_SHAPES.flatMap((frame) =>
    EYE_PUPIL_SHAPES.map((pupil) => [frame, pupil] as const),
  );
  const SMOOTH = 'shape-rendering="geometricPrecision"';

  for (const [version, content] of VERSIONS) {
    for (const [frame, pupil] of combinations) {
      it(`draws ${frame} frames and ${pupil} pupils in place, smoothing only non-square eye layers: version ${version}`, () => {
        const code = encoded(content);
        const style: StyleSettings = {
          ...DEFAULT_STYLE,
          eyeFrameShape: frame,
          eyePupilShape: pupil,
        };
        const svg = renderSvg(code, style);
        const [dots, frames, pupils] = layers(svg);
        const corners = [
          [4, 4],
          [code.size - 7 + 4, 4],
          [4, code.size - 7 + 4],
        ] as const;

        expect(layers(svg)).toHaveLength(3);
        expect(frames!.d).toBe(corners.map(([x, y]) => eyeFrame(frame, x, y)).join(''));
        expect(pupils!.d).toBe(corners.map(([x, y]) => eyePupil(pupil, x, y)).join(''));
        expect(frames!.attributes).toBe(
          frame === 'square' ? 'fill="#000000"' : `fill="#000000" ${SMOOTH}`,
        );
        expect(pupils!.attributes).toBe(
          pupil === 'square' ? 'fill="#000000"' : `fill="#000000" ${SMOOTH}`,
        );
        expect(dots!.attributes).toBe('fill="#000000"');
        expect(svg).toMatch(/^<svg [^>]*shape-rendering="crispEdges"/);
        // The matrix is unchanged: the dot layer is the one of square eyes, cell for cell.
        expect(dots!.d).toBe(layers(renderSvg(code, DEFAULT_STYLE))[0]!.d);
        expect(paintedCells(dots!.d)).toEqual(darkCells(code, (finder) => !finder));
      });
    }
  }

  for (const [frame, pupil] of combinations) {
    it(`writes three fill values with a custom pupil, two when it follows or equals the modules: ${frame} / ${pupil}`, () => {
      const code = encoded('https://example.com');
      const base: StyleSettings = {
        ...DEFAULT_STYLE,
        moduleColor: color('#2a1e16'),
        backgroundColor: color('#fde8d7'),
        eyeFrameShape: frame,
        eyePupilShape: pupil,
      };
      const fills = (style: StyleSettings) =>
        new Set(renderSvg(code, style).match(/fill="[^"]*"/g));

      expect(fills({ ...base, eyePupilColor: color('#c8553d') })).toEqual(
        new Set(['fill="#2a1e16"', 'fill="#fde8d7"', 'fill="#c8553d"']),
      );
      expect(fills(base)).toEqual(new Set(['fill="#2a1e16"', 'fill="#fde8d7"']));
      expect(fills({ ...base, eyePupilColor: color('#2a1e16') })).toEqual(
        new Set(['fill="#2a1e16"', 'fill="#fde8d7"']),
      );
      expect(renderSvg(code, base)).not.toMatch(/style=/i);
    });
  }

  it('smooths the frames and the dots of a circle-frame, square-pupil, circle-dot code, not the pupils', () => {
    const svg = renderSvg(encoded('https://example.com'), {
      ...DEFAULT_STYLE,
      dotShape: 'circle',
      eyeFrameShape: 'circle',
    });
    const [dots, frames, pupils] = layers(svg);

    expect(dots!.attributes).toContain(SMOOTH);
    expect(frames!.attributes).toContain(SMOOTH);
    expect(pupils!.attributes).not.toContain(SMOOTH);
  });

  // SHA-256 (first 16 hex digits) of the SVG of square eyes from the build before the eye-style
  // step (render.ts as of dbfe072): square frames and pupils change nothing, for every dot shape.
  const BEFORE_THE_STEP: Readonly<Record<string, string>> = {
    '1-square': 'effd5639ab22beff',
    '1-rounded': '7d035bcfb40f3756',
    '1-circle': '912fc64d0050a3e1',
    '7-square': 'add4c790e6551ed6',
    '7-rounded': '3441ac65d26b0af3',
    '7-circle': '15218fbec69cd795',
    '17-square': 'e821cefdb6bbbed5',
    '17-rounded': 'f53a709874a783b9',
    '17-circle': '00b8704cbde1dda2',
  };

  for (const [version, content] of VERSIONS) {
    for (const dotShape of DOT_SHAPES) {
      it(`gives square eyes the SVG from before the step: version ${version}, ${dotShape} dots`, async () => {
        const svg = renderSvg(encoded(content), { ...DEFAULT_STYLE, dotShape });
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(svg));
        const hash = [...new Uint8Array(digest).slice(0, 8)]
          .map((byte) => byte.toString(16).padStart(2, '0'))
          .join('');

        expect(hash).toBe(BEFORE_THE_STEP[`${version}-${dotShape}`]);
      });
    }
  }
});
