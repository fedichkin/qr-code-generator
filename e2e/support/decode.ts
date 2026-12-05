import type { Page } from '@playwright/test';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

/**
 * Screenshot of the preview named `name` → decoded text and raw bytes, or null when no code is
 * found. jsQR reads byte mode as UTF-8 and also exposes the raw bytes.
 */
export async function decodePreview(page: Page, name: string) {
  const png = PNG.sync.read(await page.getByRole('img', { name, exact: true }).screenshot());
  const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height, {
    inversionAttempts: 'attemptBoth',
  });
  return result && { text: result.data, bytes: result.binaryData };
}
