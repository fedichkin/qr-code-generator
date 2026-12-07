import { describe, expect, it } from 'vitest';
import { encodeContent, type ModuleType, type QrCode } from '@/core/qr';
import { DEFAULT_STYLE, isHexColor, type StyleSettings } from '@/core/style';
import { renderSvg } from './index';

function fixture(modules: boolean[][], types?: ModuleType[][]): QrCode {
  return {
    version: 1,
    size: modules.length,
    modules,
    types: types ?? modules.map((row) => row.map(() => 'data' as const)),
  };
}

function encoded(content: string): QrCode {
  const result = encodeContent(content);
  if (!result.ok) throw new Error('fixture content must fit');
  return result.value;
}

function color(value: string) {
  if (!isHexColor(value)) throw new Error(value);
  return value;
}

/** Every unit square `d` paints, as "x,y" — decoded from the M/h/v/z runs renderSvg emits. */
function paintedCells(d: string): Set<string> {
  const cells = new Set<string>();
  for (const [, x, y, w] of d.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
    for (let i = 0; i < Number(w); i++) cells.add(`${Number(x) + i},${y}`);
  }
  return cells;
}

describe('renderSvg', () => {
  it('renders an exact SVG string for a small fixed matrix', () => {
    const code = fixture([
      [true, false],
      [true, true],
    ]);

    expect(renderSvg(code, DEFAULT_STYLE)).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">' +
        '<rect width="10" height="10" fill="#ffffff"/>' +
        '<path fill="#000000" d="M4 4h1v1h-1zM4 5h2v1h-2z"/>' +
        '</svg>',
    );
  });

  it('keeps a quiet zone of 4 modules on every side (spec §6)', () => {
    const code = encoded('https://example.com');
    const svg = renderSvg(code, DEFAULT_STYLE);
    const d = svg.match(/<path fill="#000000" d="([^"]+)"/)![1]!;
    const cells = [...paintedCells(d)].map(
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

  it('paints exactly the dark modules of the matrix', () => {
    const code = encoded('Привіт, світ 👋 ');
    const d = renderSvg(code, DEFAULT_STYLE).match(/ d="([^"]+)"/)![1]!;
    const expected = new Set<string>();
    code.modules.forEach((row, y) =>
      row.forEach((dark, x) => dark && expected.add(`${x + 4},${y + 4}`)),
    );

    expect(paintedCells(d)).toEqual(expected);
  });

  it('is deterministic for the same code and style', () => {
    const code = encoded('same');

    expect(renderSvg(code, DEFAULT_STYLE)).toBe(renderSvg(code, DEFAULT_STYLE));
  });

  it('sets no pixel size: the page sizes it with CSS through the viewBox', () => {
    const svg = renderSvg(encoded('x'), DEFAULT_STYLE);

    expect(svg).not.toMatch(/<svg[^>]* (width|height)=/);
  });

  it('uses only presentation attributes and never embeds the content (ADR-0006, ADR-0008)', () => {
    const content = '<script>alert(1)</script>" onload="x';
    const svg = renderSvg(encoded(content), DEFAULT_STYLE);

    expect(svg).not.toMatch(/style=|<script|\son\w+=/i);
    expect(svg).not.toContain('alert');
    expect(svg.replace(/#[0-9a-f]{6}|http:\/\/www\.w3\.org\/2000\/svg/gi, '')).toMatch(
      /^[<>/="\s\w.-]+$/,
    );
  });

  it('applies moduleColor and backgroundColor from the style', () => {
    const style: StyleSettings = {
      ...DEFAULT_STYLE,
      moduleColor: color('#3d322b'),
      backgroundColor: color('#fdf8f3'),
    };
    const svg = renderSvg(fixture([[true]]), style);

    expect(svg).toContain('<rect width="9" height="9" fill="#fdf8f3"/>');
    expect(svg).toContain('<path fill="#3d322b" d="M4 4h1v1h-1z"/>');
  });

  it('draws eye pupils in moduleColor when eyePupilColor is null: one path for every dark module', () => {
    const svg = renderSvg(encoded('pupils'), DEFAULT_STYLE);

    expect(svg.match(/<path /g)).toHaveLength(1);
  });

  it('draws the 3×3 eye pupils in eyePupilColor when it is set', () => {
    const code = encoded('pupils');
    const svg = renderSvg(code, { ...DEFAULT_STYLE, eyePupilColor: color('#e8936b') });
    const pupil = svg.match(/<path fill="#e8936b" d="([^"]+)"/)![1]!;
    const body = svg.match(/<path fill="#000000" d="([^"]+)"/)![1]!;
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

    expect(paintedCells(pupil)).toEqual(expected);
    expect([...paintedCells(pupil)].some((cell) => paintedCells(body).has(cell))).toBe(false);
  });
});

describe('renderSvg with a declared size (ADR-0003)', () => {
  const code = fixture([
    [true, false],
    [true, true],
  ]);
  const unsized =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">' +
    '<rect width="10" height="10" fill="#ffffff"/>' +
    '<path fill="#000000" d="M4 4h1v1h-1zM4 5h2v1h-2z"/>' +
    '</svg>';

  it('adds width and height in pixels and keeps the viewBox and the markup unchanged', () => {
    expect(renderSvg(code, DEFAULT_STYLE, { size: 1040 })).toBe(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1040" height="1040" viewBox="0 0 10 10" shape-rendering="crispEdges" aria-hidden="true">' +
        '<rect width="10" height="10" fill="#ffffff"/>' +
        '<path fill="#000000" d="M4 4h1v1h-1zM4 5h2v1h-2z"/>' +
        '</svg>',
    );
  });

  it('renders byte for byte as before without options or with empty options', () => {
    expect(renderSvg(code, DEFAULT_STYLE)).toBe(unsized);
    expect(renderSvg(code, DEFAULT_STYLE, {})).toBe(unsized);
  });

  it('keeps the same path data for a real code at its export size', () => {
    const real = encoded('https://example.com');
    const plain = renderSvg(real, DEFAULT_STYLE);
    const n = real.size + 8;
    const sized = renderSvg(real, DEFAULT_STYLE, { size: 1056 });

    expect(sized).toContain(`width="1056" height="1056" viewBox="0 0 ${n} ${n}"`);
    expect(sized.replace(' width="1056" height="1056"', '')).toBe(plain);
  });
});
