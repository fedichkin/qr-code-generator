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

/** Raster sides a camera-like decode tries after the image's own size, from small to large. */
export const CAMERA_SIDES = [264, 330, 400, 500, 660, 800] as const;

function decodeRaster(bytes: Buffer): string | null {
  const png = PNG.sync.read(bytes);
  const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height, {
    inversionAttempts: 'attemptBoth',
  });
  return result?.data ?? null;
}

/**
 * Decodes a downloaded file the way a camera meets it — at more than one scale (user decision for
 * dot-shape T8). jsQR's block binariser misses some circle-dot codes at one exact raster size and
 * reads them at the next (e.g. `https://example.com` + Circle fails at 800 and 1056 px, decodes at
 * 150–660 px) although every module is pixel-verified correct. So the file's own size is tried
 * first, then `CAMERA_SIDES`, rendered by the browser with smoothing. Returns the decoded text and
 * every side tried, so a test can report which size read it. Phone scans stay a manual ship check.
 */
export async function decodeLikeCamera(
  page: Page,
  file: { readonly svg: string } | { readonly png: Buffer },
): Promise<{ text: string | null; tried: string[] }> {
  const viewer = await page.context().newPage();
  const tried: string[] = [];
  try {
    await viewer.setViewportSize({ width: 1200, height: 1200 });
    const render = async (side: number | null) => {
      const html =
        'svg' in file
          ? side === null
            ? file.svg
            : file.svg.replace(/^<svg[^>]*>/, (root) =>
                root
                  .replace(/ (width|height)="\d+"/g, '')
                  .replace('<svg ', `<svg width="${side}" height="${side}" `),
              )
          : `<img alt="" src="data:image/png;base64,${file.png.toString('base64')}"${side === null ? '' : ` width="${side}" height="${side}"`}>`;
      await viewer.setContent(`<body style="margin:0">${html}</body>`);
      const element = viewer.locator('svg, img').first();
      await element.evaluate((el) =>
        el instanceof HTMLImageElement ? el.decode() : Promise.resolve(),
      );
      return element.screenshot();
    };
    for (const side of [null, ...CAMERA_SIDES]) {
      tried.push(side === null ? 'own size' : `${side}px`);
      const text = decodeRaster(await render(side));
      if (text !== null) return { text, tried };
    }
    return { text: null, tried };
  } finally {
    await viewer.close();
  }
}
