import { expect, test, type Page } from '@playwright/test';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';

/*
 * spec §6 NFR «Читабельність актуального коду» + sad.md §10 QG-1: a screenshot of the current code
 * decodes back to the field content character for character; the dimmed demo and stale codes do
 * not decode (R3). Decoder: jsQR — it reads byte mode as UTF-8 and also exposes the raw bytes,
 * which we compare too. Captured at the default e2e viewport (desktop, DPR 1, 20rem square) as the
 * test plan prescribes, and on the 14rem phone square at DPR 2 and 3 (risk R1, ADR-0009).
 */

const MAX_LENGTH = 'ж'.repeat(252); // 2 × 252 = 504 UTF-8 bytes, the version-17 limit (ADR-0009)
const SAMPLES: [string, string][] = [
  ['a Latin link', 'https://example.dev/portfolio?ref=qr'],
  ['Cyrillic', 'Привіт, світ'],
  ['emoji', '🎉🚀 party 🥳'],
  ['a trailing space (AC-09 sample)', 'Привіт, світ 👋 '],
  ['the maximum length (504 bytes)', MAX_LENGTH],
  ['line feeds', 'line one\nline two\n'],
];

/** Screenshot of the preview element → decoded text and bytes, or null when nothing is found. */
async function decodePreview(page: Page, name: string) {
  const png = PNG.sync.read(await page.getByRole('img', { name, exact: true }).screenshot());
  const result = jsQR(new Uint8ClampedArray(png.data), png.width, png.height, {
    inversionAttempts: 'attemptBoth',
  });
  return result && { text: result.data, bytes: result.binaryData };
}

function field(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('the maximum-length sample really is 504 UTF-8 bytes', () => {
  expect(new TextEncoder().encode(MAX_LENGTH)).toHaveLength(504);
});

for (const [label, content] of SAMPLES) {
  test(`AC-09: the current code for ${label} decodes back to exactly the field content`, async ({
    page,
  }) => {
    await field(page).fill(content);
    await expect(field(page)).toHaveValue(content);

    const decoded = await decodePreview(page, 'QR code for your text');

    expect(decoded, 'the code was not recognised').not.toBeNull();
    expect(decoded!.text).toBe(content);
    expect(decoded!.bytes).toEqual(Array.from(new TextEncoder().encode(content)));
  });
}

test('AC-03: the dimmed example code does not decode', async ({ page }) => {
  await expect(page.getByRole('img', { name: 'Example QR code' })).toBeVisible();

  expect(await decodePreview(page, 'Example QR code')).toBeNull();
});

test('AC-05: the dimmed outdated code does not decode', async ({ page }) => {
  await field(page).fill('https://example.dev/portfolio?ref=qr');
  expect(await decodePreview(page, 'QR code for your text')).not.toBeNull();

  await field(page).fill('a'.repeat(505));

  await expect(page.getByRole('img', { name: 'Outdated QR code' })).toBeVisible();
  expect(await decodePreview(page, 'Outdated QR code')).toBeNull();
});

for (const deviceScaleFactor of [2, 3]) {
  test.describe(`phone preview (375×667, DPR ${deviceScaleFactor}, 14rem square)`, () => {
    test.use({ viewport: { width: 375, height: 667 }, deviceScaleFactor });

    for (const [label, content] of SAMPLES) {
      test(`AC-09, R1: the current code for ${label} decodes back to exactly the field content`, async ({
        page,
      }) => {
        await field(page).fill(content);
        await expect(field(page)).toHaveValue(content);

        expect((await decodePreview(page, 'QR code for your text'))?.text).toBe(content);
      });
    }
  });
}
