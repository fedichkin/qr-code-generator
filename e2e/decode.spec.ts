import { expect, test, type Page } from '@playwright/test';
import { MAX_CONTENT_BYTES, TOO_LONG } from './support/content';
import { decodePreview } from './support/decode';

/*
 * spec §6 NFR «Читабельність актуального коду» + sad.md §10 QG-1: a screenshot of the current code
 * decodes back to the field content character for character; the dimmed demo and stale codes do
 * not decode (R3). Decoder: jsQR — it reads byte mode as UTF-8 and also exposes the raw bytes,
 * which we compare too. Captured at the default e2e viewport (desktop, DPR 1, 20rem square) as the
 * test plan prescribes, and on the 14rem phone square at DPR 2 and 3 (risk R1, ADR-0009).
 */

const MAX_LENGTH = 'ж'.repeat(MAX_CONTENT_BYTES / 2); // 2 bytes each: exactly the limit
const SAMPLES: [string, string][] = [
  ['a Latin link', 'https://example.dev/portfolio?ref=qr'],
  ['Cyrillic', 'Привіт, світ'],
  ['emoji', '🎉🚀 party 🥳'],
  ['a trailing space (AC-09 sample)', 'Привіт, світ 👋 '],
  ['the maximum length (504 bytes)', MAX_LENGTH],
  ['line feeds', 'line one\nline two\n'],
];

function field(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('the length fixtures sit on the limit: the maximum sample fits, TOO_LONG is one byte over', () => {
  expect(MAX_CONTENT_BYTES).toBe(504);
  expect(new TextEncoder().encode(MAX_LENGTH)).toHaveLength(MAX_CONTENT_BYTES);
  expect(new TextEncoder().encode(TOO_LONG)).toHaveLength(MAX_CONTENT_BYTES + 1);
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

test('AC-03: the dimmed example code does not decode, though the same code undimmed does', async ({
  page,
}) => {
  const demo = page.getByRole('img', { name: 'Example QR code' });
  await expect(demo).toBeVisible();
  await expect(demo.locator('svg')).toHaveCount(1);

  expect(await decodePreview(page, 'Example QR code')).toBeNull();

  // Control: without the band and the dimming, the very same SVG decodes to the page address, so
  // the null above comes from the dimming and not from an empty or missing code (review F8).
  await demo.evaluate((preview) => {
    preview.querySelector('[aria-hidden="true"]:not(svg)')?.remove();
    for (const layer of preview.querySelectorAll<HTMLElement>(':scope > div')) {
      layer.style.opacity = '1';
    }
  });
  await expect(demo.getByText('Example')).toHaveCount(0);
  expect((await decodePreview(page, 'Example QR code'))?.text).toBe(new URL('./', page.url()).href);
});

test('AC-05: the dimmed outdated code does not decode', async ({ page }) => {
  await field(page).fill('https://example.dev/portfolio?ref=qr');
  expect(await decodePreview(page, 'QR code for your text')).not.toBeNull();

  await field(page).fill(TOO_LONG);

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
