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

/** n and the dark-module matrix an SVG from `renderSvg` paints (viewBox + M/h/v/z runs). */
export function svgMatrix(svg: string): { modules: number; matrix: boolean[][] } {
  const modules = Number(/viewBox="0 0 (\d+) \1"/.exec(svg)![1]);
  const matrix = Array.from({ length: modules }, () => Array<boolean>(modules).fill(false));
  for (const [, d] of svg.matchAll(/<path [^>]*d="([^"]+)"/g)) {
    for (const [, x, y, w] of d!.matchAll(/M(\d+) (\d+)h(\d+)v1h-\d+z/g)) {
      for (let i = 0; i < Number(w); i++) matrix[Number(y)]![Number(x) + i] = true;
    }
  }
  return { modules, matrix };
}
