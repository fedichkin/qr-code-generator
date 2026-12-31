/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { previewMarkup } from './support/download';
import { SHAPES, chooseShape, contentField, shapeRadio, showCurrent } from './support/dot-shape';

/*
 * dot-shape spec §5 AC-09 + §6 «Робота під production-політикою безпеки», sad §8 «Приватність і
 * сховище»: the shape is never stored or sent, changing it raises no CSP violation and makes no
 * request, a reload or a fresh load starts on Square, and a bfcache restore keeps the shape and
 * the colours while the content is gone (`dot-shape-bfcache.spec.ts`, which needs its own browser
 * launch). Against the production build.
 */

const CONTENT = 'https://example.com';

async function dotsAreSquare(page: Page, name: string) {
  return !/<path [^>]*d="[^"]*a/.test(await previewMarkup(page, name));
}

async function expectSquare(page: Page, name = 'Example QR code') {
  await openAccordion(page, 'Shapes');
  await expect(shapeRadio(page, 'Square')).toBeChecked();
  await expect(shapeRadio(page, 'Circle')).not.toBeChecked();
  expect(await dotsAreSquare(page, name)).toBe(true);
}

test('changing the shape stores nothing, sends nothing and raises no CSP violation', async ({
  page,
}) => {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  page.on('pageerror', (error) => violations.push(`pageerror: ${error.message}`));
  await page.goto('./', { waitUntil: 'load' });
  const url = page.url();
  const requests: string[] = [];
  page.on('request', (request) => requests.push(`${request.method()} ${request.url()}`));

  await showCurrent(page, CONTENT);
  for (const name of [...SHAPES, 'Circle', 'Rounded'] as const) await chooseShape(page, name);

  expect(page.url()).toBe(url);
  const stored = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    cookie: document.cookie,
    databases: (await indexedDB.databases()).length,
    historyState: history.state as unknown,
  }));
  expect(stored).toEqual({ local: 0, session: 0, cookie: '', databases: 0, historyState: null });
  expect(await page.context().cookies()).toEqual([]);
  expect(requests).toEqual([]);
  expect(violations).toEqual([]);
});

test('a reload, and a new page in the same browser, start on Square', async ({ page }) => {
  await page.goto('./');
  await chooseShape(page, 'Circle');

  await page.reload();
  await expectSquare(page);

  await chooseShape(page, 'Circle');
  const second = await page.context().newPage();
  await second.goto('./');
  await expectSquare(second);
});

test('Back to a page the browser loads anew shows Square, not the radio it could refill (AC-09)', async ({
  page,
}) => {
  // Playwright's Chromium runs with the bfcache off, so Back always loads the page anew here.
  await page.addInitScript(() => {
    addEventListener('pageshow', (event) => {
      (window as unknown as { __restored: boolean }).__restored = event.persisted;
    });
  });
  await page.goto('./');
  const stylesheet = await page.locator('link[rel="stylesheet"]').getAttribute('href');
  await contentField(page).fill(CONTENT);
  await chooseShape(page, 'Circle');

  await page.goto(new URL(stylesheet!, page.url()).href);
  await page.goBack();

  expect(await page.evaluate(() => (window as unknown as { __restored: boolean }).__restored)).toBe(
    false,
  );
  await expect(contentField(page)).toHaveValue('');
  await expectSquare(page);
});
