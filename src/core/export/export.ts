/**
 * The export rule for downloaded files (feature ADR-0003): every module takes the same whole
 * number of pixels, and the side is the smallest such size of at least 1024 px. File names are
 * fixed and neutral, so nothing about the content leaks through them (AC-06).
 */
import type { QrCode } from '../qr';
import { QUIET_ZONE } from '../render';

/** Smallest side of a downloaded file, in pixels. */
export const EXPORT_MIN_SIDE = 1024;

export const EXPORT_FILE_NAMES = Object.freeze({
  svg: 'qr-code.svg',
  png: 'qr-code.png',
} as const);

export interface ExportScale {
  /** Modules per row, quiet zone included. */
  readonly modules: number;
  readonly pixelsPerModule: number;
  /** Width and height of the file in pixels: `pixelsPerModule × modules`. */
  readonly side: number;
}

export function exportScale(code: QrCode): ExportScale {
  const modules = code.size + 2 * QUIET_ZONE;
  const pixelsPerModule = Math.ceil(EXPORT_MIN_SIDE / modules);
  return { modules, pixelsPerModule, side: pixelsPerModule * modules };
}
