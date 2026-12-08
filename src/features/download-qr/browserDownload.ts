/**
 * The only place a file leaves the page (feature ADR-0001): a `blob:` address and a link with
 * `download` — no network, a fixed file name, nothing of the content in the address.
 * Expected failures come back as a `Result`, never as an exception (sad §8).
 */
import { err, ok, type CoreError, type Result } from '@/core/result';

/**
 * How long a download's `blob:` address stays alive after the click. Generous, because iOS Safari
 * may open the file in a viewer first (sad §11 R3).
 */
export const REVOKE_DELAY_MS = 40_000;

/** The PNG must be ready within this long after the click (AC-03). */
export const PNG_DEADLINE_MS = 5_000;

export interface PngError extends CoreError {
  readonly code: 'png-failed' | 'png-timeout';
}

const PNG_FAILED: PngError = { code: 'png-failed', message: 'The PNG could not be created' };
const PNG_TIMEOUT: PngError = {
  code: 'png-timeout',
  message: `The PNG was not ready within ${PNG_DEADLINE_MS} ms`,
};

export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}

/** Draws the SVG 1:1 on a `side × side` canvas (feature ADR-0003). The first outcome wins. */
export function rasterizePng(
  svg: string,
  side: number,
  deadlineMs = PNG_DEADLINE_MS,
): Promise<Result<Blob, PngError>> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    let settled = false;
    const settle = (result: Result<Blob, PngError>) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(result);
    };
    const timer = setTimeout(() => settle(err(PNG_TIMEOUT)), deadlineMs);

    const image = new Image();
    image.addEventListener('error', () => settle(err(PNG_FAILED)));
    image.addEventListener('load', () => {
      if (settled) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = side;
        canvas.height = side;
        // sRGB so PNG pixels are exactly the applied colors in every browser (qr-colors spec §6,
        // sad §11 R2); a browser without `colorSpace` ignores the key and is sRGB by default.
        const context = canvas.getContext('2d', { colorSpace: 'srgb' });
        if (!context) {
          settle(err(PNG_FAILED));
          return;
        }
        context.drawImage(image, 0, 0, side, side);
        canvas.toBlob((blob) => settle(blob ? ok(blob) : err(PNG_FAILED)), 'image/png');
      } catch {
        // Safari may taint the canvas after drawing an SVG and refuse to export it (sad §11 R6).
        settle(err(PNG_FAILED));
      }
    });
    image.src = url;
  });
}
