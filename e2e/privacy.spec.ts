/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';

// AC-10 / sad.md §10 QG-3: the visitor's content stays on the page — not in the address, not in
// browser storage, not on the network — and is gone after a reload or a back/forward return.
const SECRET = 'https://private.example/invoice?id=42 — секрет 👋';

function field(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

async function expectFreshPage(page: Page) {
  await expect(field(page)).toHaveValue('');
  await expect(page.getByRole('img', { name: 'Example QR code', exact: true })).toBeVisible();
}

test('typing and editing change neither the address nor any browser storage', async ({ page }) => {
  await page.goto('./');
  const url = page.url();

  await field(page).pressSequentially(SECRET.slice(0, 20));
  await field(page).fill(SECRET);
  await field(page).press('Backspace');
  await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();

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
});

test('typing and editing send no network request once the page has loaded', async ({ page }) => {
  await page.goto('./', { waitUntil: 'load' });
  // The one request typing may cause is this site's own Cyrillic font file (c3-redesign AC-14),
  // pinned by fonts.spec.ts. It is loaded up front, so nothing at all may follow here.
  await page.evaluate(() => document.fonts.load('16px Onest', 'секрет'));
  const requests: string[] = [];
  page.on('request', (request) => requests.push(`${request.method()} ${request.url()}`));

  await field(page).pressSequentially('hello ');
  await field(page).fill(SECRET);
  await field(page).fill('a'.repeat(3000));
  await field(page).fill('');
  await page.keyboard.insertText(SECRET);
  await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();

  expect(requests).toEqual([]);
});

test('a reload shows an empty field and the example code', async ({ page }) => {
  await page.goto('./');
  await field(page).fill(SECRET);
  await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();

  await page.reload();

  await expectFreshPage(page);
});

test('leaving the page and coming back with Back shows an empty field and the example code', async ({
  page,
}) => {
  await page.goto('./');
  const stylesheet = await page.locator('link[rel="stylesheet"]').getAttribute('href');
  expect(stylesheet).toBeTruthy();
  await field(page).fill(SECRET);
  await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();

  await page.goto(new URL(stylesheet!, page.url()).href);
  await page.goBack();

  await expectFreshPage(page);
});
