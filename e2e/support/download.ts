/// <reference lib="dom" />
import { readFile } from 'node:fs/promises';
import { expect, type Page } from '@playwright/test';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

export type Format = 'SVG' | 'PNG';

/** Clicks (or taps) «Download <format>» and returns the browser's download with its bytes. */
export async function download(page: Page, format: Format, how: 'click' | 'tap' = 'click') {
  const button = page.getByRole('button', { name: `Download ${format}`, exact: true });
  const [event] = await Promise.all([page.waitForEvent('download'), button[how]()]);
  const path = await event.path();
  return { download: event, bytes: await readFile(path) };
}

type HeldWindow = Window & { __held: (() => void)[] };

/** Every `toBlob` from the next navigation on waits until the test releases it with `releasePng`. */
export async function holdPng(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as HeldWindow;
    w.__held = [];
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (...args) {
      w.__held.push(() => toBlob.apply(this, args));
    };
  });
}

/** How many PNGs are being held right now. */
export function heldPngs(page: Page) {
  return page.evaluate(() => (window as unknown as HeldWindow).__held.length);
}

/** Waits until exactly one PNG is held, then lets it finish. */
export async function releasePng(page: Page) {
  await expect.poll(() => heldPngs(page)).toBe(1);
  await page.evaluate(() => (window as unknown as HeldWindow).__held.shift()!());
}

/** Decoded text and raw bytes of the code in a PNG image, or null when none is found. */
export function decodePng(bytes: Buffer) {
  const png = PNG.sync.read(bytes);
  const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height, {
    inversionAttempts: 'attemptBoth',
  });
  return result && { text: result.data, bytes: result.binaryData };
}

/**
 * Renders an SVG file the way an image viewer would — at its declared size, on a blank page
 * outside the app — and returns a PNG screenshot of it.
 */
export async function rasterizeSvg(page: Page, svg: string): Promise<Buffer> {
  const viewer = await page.context().newPage();
  try {
    await viewer.setViewportSize({ width: 1200, height: 1200 });
    await viewer.setContent(`<body style="margin:0">${svg}</body>`);
    return await viewer.locator('svg').screenshot();
  } finally {
    await viewer.close();
  }
}

export interface ColourPair {
  readonly module: string;
  readonly background: string;
}

/**
 * Module (true) / background cells of an n×n image, sampled at the centre of every module. A
 * pixel is a module when it is nearer (RGB distance) to the applied module colour than to the
 * background colour — not by brightness, which fails on inversions and pastels (qr-colors spec §6,
 * sad §11 R6).
 */
export function moduleMatrix(
  bytes: Buffer,
  modules: number,
  colours: ColourPair = { module: '#000000', background: '#ffffff' },
): boolean[][] {
  const png = PNG.sync.read(bytes);
  const scale = png.width / modules;
  const module = rgb(colours.module);
  const background = rgb(colours.background);
  return Array.from({ length: modules }, (_, row) =>
    Array.from({ length: modules }, (_, column) => {
      const x = Math.floor((column + 0.5) * scale);
      const y = Math.floor((row + 0.5) * scale);
      const pixel = [...png.data.subarray((y * png.width + x) * 4, (y * png.width + x) * 4 + 3)];
      return distance(pixel, module) < distance(pixel, background);
    }),
  );
}

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

function distance(a: number[], b: number[]): number {
  return Math.hypot(...a.map((v, i) => v - b[i]!));
}

/**
 * The chunk types of a PNG file, in order. `pngjs` ignores colour-profile chunks (`iCCP`, `gAMA`,
 * `cHRM`) when decoding, so whether the file carries one is checked on the raw chunk list.
 */
export function pngChunks(bytes: Buffer): string[] {
  const types: string[] = [];
  for (let offset = 8; offset + 8 <= bytes.length;) {
    const length = bytes.readUInt32BE(offset);
    types.push(bytes.toString('latin1', offset + 4, offset + 8));
    offset += 12 + length;
  }
  return types;
}

/** Colour-profile chunks a viewer may apply, shifting the colours away from the applied pair. */
export const COLOUR_PROFILE_CHUNKS = ['iCCP', 'gAMA', 'cHRM'] as const;

/** Every distinct pixel colour of a PNG as #rrggbbaa. */
export function pixelColours(bytes: Buffer): Set<string> {
  const png = PNG.sync.read(bytes);
  const colours = new Set<string>();
  for (let i = 0; i < png.data.length; i += 4) {
    colours.add(
      '#' + [...png.data.subarray(i, i + 4)].map((v) => v.toString(16).padStart(2, '0')).join(''),
    );
  }
  return colours;
}

/**
 * The preview's inline SVG markup, with empty elements written self-closing as `renderSvg` writes
 * them (the DOM serialises `<rect/>` as `<rect></rect>`).
 */
export async function previewMarkup(page: Page, name = 'QR code for your text'): Promise<string> {
  const html = await page
    .getByRole('img', { name, exact: true })
    .locator('svg')
    .evaluate((svg) => svg.outerHTML);
  return html.replace(/<(\w+)([^>]*)><\/\1>/g, '<$1$2/>');
}

/** The visible status line under the download buttons (not the hidden live region). */
export async function statusLine(page: Page) {
  const button = page.getByRole('button', { name: 'Download SVG', exact: true });
  return page.locator(`[id="${await button.getAttribute('aria-describedby')}"]`);
}

/** Quiet zone on every side, in modules — written out here, not imported from `src`. */
const QUIET_ZONE = 4;

/**
 * n and the dark-module matrix of an SVG from `renderSvg`, told by pixels (dot-shape sad §8): the
 * SVG is rasterised at a whole number of pixels per module (n from the `viewBox`) and the centre of
 * every module is classified by the applied colours. Works for every dot shape and for eyes drawn
 * as whole figures. `bytes` is the raster, for `shapeProbe`.
 */
export async function svgModules(
  page: Page,
  svg: string,
  colours: ColourPair = { module: '#000000', background: '#ffffff' },
): Promise<{ modules: number; matrix: boolean[][]; scale: number; bytes: Buffer }> {
  const modules = Number(/viewBox="0 0 (\d+) \1"/.exec(svg)![1]);
  const scale = Math.ceil(1024 / modules);
  const side = modules * scale;
  const sized = svg.replace(/^<svg[^>]*>/, (root) =>
    root
      .replace(/ (width|height)="\d+"/g, '')
      .replace('<svg ', `<svg width="${side}" height="${side}" `),
  );
  const bytes = await rasterizeSvg(page, sized);
  return { modules, matrix: moduleMatrix(bytes, modules, colours), scale, bytes };
}

/** Whether (x, y) — in modules, quiet zone included — lies in one of the three 7×7 corner eyes. */
export function inCornerEye(modules: number, x: number, y: number): boolean {
  const far = modules - QUIET_ZONE - 7;
  const within = (v: number, from: number) => v >= from && v < from + 7;
  return (
    (within(x, QUIET_ZONE) && within(y, QUIET_ZONE)) ||
    (within(x, far) && within(y, QUIET_ZONE)) ||
    (within(x, QUIET_ZONE) && within(y, far))
  );
}

export type Paint = 'module' | 'background';

export interface ShapeProbe {
  readonly x: number;
  readonly y: number;
  /** Corner pixels: top-left, top-right, bottom-right, bottom-left. */
  readonly corners: readonly Paint[];
  /** Pixels in the middle of each side: top, right, bottom, left. */
  readonly sides: readonly Paint[];
}

/**
 * For every dark module outside the corner eyes (dot-shape sad §8): the paint of its corner pixels
 * and of the pixels in the middle of its sides, each told by the nearer applied colour. A circle or
 * a rounded square has background corners and module sides; a square has module corners.
 */
export function shapeProbe(
  bytes: Buffer,
  modules: number,
  colours: ColourPair = { module: '#000000', background: '#ffffff' },
): ShapeProbe[] {
  const png = PNG.sync.read(bytes);
  const scale = png.width / modules;
  const module = rgb(colours.module);
  const background = rgb(colours.background);
  const paint = (px: number, py: number): Paint => {
    const i = (py * png.width + px) * 4;
    const pixel = [...png.data.subarray(i, i + 3)];
    return distance(pixel, module) < distance(pixel, background) ? 'module' : 'background';
  };
  const matrix = moduleMatrix(bytes, modules, colours);
  const probes: ShapeProbe[] = [];
  matrix.forEach((row, y) =>
    row.forEach((dark, x) => {
      if (!dark || inCornerEye(modules, x, y)) return;
      const left = Math.ceil(x * scale);
      const top = Math.ceil(y * scale);
      const right = Math.ceil((x + 1) * scale) - 1;
      const bottom = Math.ceil((y + 1) * scale) - 1;
      const midX = Math.floor((x + 0.5) * scale);
      const midY = Math.floor((y + 0.5) * scale);
      probes.push({
        x,
        y,
        corners: [paint(left, top), paint(right, top), paint(right, bottom), paint(left, bottom)],
        sides: [paint(midX, top), paint(right, midY), paint(midX, bottom), paint(left, midY)],
      });
    }),
  );
  return probes;
}
