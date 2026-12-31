import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

/* c3-redesign AC-14, spec §6 «Шрифти», ADR-0003: fonts from our own build, only the needed sets. */

const FONT_BUDGET_BYTES = 100_000;

interface FontResponse {
  readonly name: string;
  readonly origin: string;
  readonly bytes: number;
}

/** Every font response of the page, as `Onest-latin`, with the bytes it took. */
function collectFonts(page: Page) {
  const pending: Promise<FontResponse>[] = [];
  page.on('response', (response) => {
    if (response.request().resourceType() !== 'font') return;
    const url = new URL(response.url());
    pending.push(
      response.body().then((body) => ({
        name:
          /([A-Za-z]+-(?:latin|cyrillic)(?:-ext)?)-[\w-]{8}\.woff2$/.exec(
            url.pathname + url.search,
          )?.[1] ?? '',
        origin: url.origin,
        bytes: body.length,
      })),
    );
  });
  return () => Promise.all(pending);
}

async function openPage(page: Page) {
  await page.goto('./', { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
}

test('the empty page takes the two Latin sets, at most 100 kB', async ({ page }) => {
  const fonts = collectFonts(page);
  await openPage(page);

  const loaded = await fonts();
  expect(loaded.map((font) => font.name).sort()).toEqual(['Onest-latin', 'Unbounded-latin']);
  expect(loaded.reduce((sum, font) => sum + font.bytes, 0)).toBeLessThanOrEqual(FONT_BUDGET_BYTES);
});

test('typing Cyrillic loads the Cyrillic set of Onest, only then and from this site', async ({
  page,
  baseURL,
}) => {
  const origin = new URL(baseURL!).origin;
  const foreign: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (/^https?:$/.test(url.protocol) && url.origin !== origin) foreign.push(request.url());
  });
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  const fonts = collectFonts(page);
  await openPage(page);
  const before = (await fonts()).length;

  await page.getByRole('textbox', { name: 'Text or link' }).fill('Привіт, світ');
  await expect
    .poll(async () => (await fonts()).slice(before).map((font) => font.name))
    .toEqual(['Onest-cyrillic']);
  await page.waitForLoadState('networkidle');

  expect((await fonts()).slice(before)).toHaveLength(1);
  expect((await fonts()).every((font) => font.origin === origin)).toBe(true);
  expect(foreign).toEqual([]);
  expect(violations).toEqual([]);
});

test('the built page preloads exactly the two Latin files', async ({ page }) => {
  await page.goto('./');
  const preloads = page.locator('link[rel="preload"]');
  await expect(preloads).toHaveCount(2);
  for (const [i, name] of ['Onest-latin', 'Unbounded-latin'].entries()) {
    const link = preloads.nth(i);
    await expect(link).toHaveAttribute(
      'href',
      new RegExp(`^/qr-code-generator/assets/${name}-[\\w-]{8}\\.woff2$`),
    );
    await expect(link).toHaveAttribute('as', 'font');
    await expect(link).toHaveAttribute('type', 'font/woff2');
    await expect(link).toHaveAttribute('crossorigin', '');
  }
});

test('the sets cover the same characters as in the C3 canon', () => {
  const faces = (file: string) =>
    readFileSync(new URL(file, import.meta.url), 'utf8')
      .split('@font-face')
      .slice(1)
      .map((face) => {
        const [, family, set] = /url\(['"]?(?:\.\/fonts\/)?(\w+)(?:-\d+)?-([a-z-]+)\.woff2/.exec(
          face,
        )!;
        const range = /unicode-range:([^;]+);/.exec(face)![1]!.replace(/\s+/g, ' ').trim();
        return `${family} ${set}: ${range}`;
      });
  const canon = [...new Set(faces('../docs/v2.0/qr-design-system/fonts/fonts.css'))];
  expect(canon).toHaveLength(8);
  expect(faces('../src/shared/styles/fonts.css').sort()).toEqual(canon.sort());
});
