/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';

/*
 * qr-colors spec §5 AC-11 + sad §8 «Приватність і сховище»: colors are never stored or sent,
 * changing them raises no CSP violation, a reload is black on white, and Back without the bfcache
 * loads the page anew black on white. The bfcache restore is in `colors-bfcache.spec.ts`, which
 * needs its own browser launch. Against the production build.
 */

type Group = 'Module color' | 'Background color';

function contentField(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

function group(page: Page, name: Group) {
  return page.getByRole('group', { name, exact: true });
}

function hexField(page: Page, name: Group) {
  return group(page, name).getByRole('textbox', { name: 'Hex code' });
}

async function previewFills(page: Page) {
  return page
    .getByRole('img')
    .locator('svg > [fill]')
    .evaluateAll((elements) => [...new Set(elements.map((el) => el.getAttribute('fill')))]);
}

function collectCspViolations(page: Page): string[] {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  page.on('pageerror', (error) => violations.push(`pageerror: ${error.message}`));
  return violations;
}

/** Custom colours through every way of changing them, ending on Plum modules on Sage. */
async function changeColours(page: Page) {
  await group(page, 'Module color').getByRole('radio', { name: 'Espresso #2a1e16' }).check();
  await hexField(page, 'Background color').fill('#fde8d7');
  await hexField(page, 'Background color').press('Enter');
  await page.getByRole('button', { name: 'Swap colors' }).click();
  await page.getByRole('button', { name: 'Reset colors' }).click();
  await group(page, 'Module color').getByRole('radio', { name: 'Plum #4b2a4f' }).check();
  await group(page, 'Background color').getByRole('radio', { name: 'Sage #e3eedb' }).check();
  await expect(hexField(page, 'Module color')).toHaveValue('#4b2a4f');
  await expect(hexField(page, 'Background color')).toHaveValue('#e3eedb');
}

async function expectStandardColours(page: Page) {
  await expect(hexField(page, 'Module color')).toHaveValue('#000000');
  await expect(hexField(page, 'Background color')).toHaveValue('#ffffff');
  await expect(
    group(page, 'Module color').getByRole('radio', { name: 'Black #000000' }),
  ).toBeChecked();
  await expect(
    group(page, 'Background color').getByRole('radio', { name: 'White #ffffff' }),
  ).toBeChecked();
  expect(await previewFills(page)).toEqual(['#ffffff', '#000000']);
}

test('changing colors stores nothing, sends nothing and raises no CSP violation', async ({
  page,
}) => {
  const violations = collectCspViolations(page);
  const consoleTexts: string[] = [];
  await page.goto('./', { waitUntil: 'load' });
  const url = page.url();
  const requests: string[] = [];
  page.on('request', (request) => requests.push(`${request.method()} ${request.url()}`));
  page.on('console', (message) => consoleTexts.push(message.text()));

  await contentField(page).fill('https://example.com');
  await changeColours(page);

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
  expect(consoleTexts.filter((text) => /#4b2a4f|#e3eedb/i.test(text))).toEqual([]);
});

test('a reload, and a new page in the same browser, start black on white', async ({ page }) => {
  await page.goto('./');
  await changeColours(page);

  await page.reload();
  await expectStandardColours(page);

  await changeColours(page);
  const second = await page.context().newPage();
  await second.goto('./');
  await expectStandardColours(second);
});

test('Back to a page the browser loads anew shows black on white, not the colors it could refill (AC-11)', async ({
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
  await contentField(page).fill('https://example.com');
  await changeColours(page);

  await page.goto(new URL(stylesheet!, page.url()).href);
  await page.goBack();

  expect(await page.evaluate(() => (window as unknown as { __restored: boolean }).__restored)).toBe(
    false,
  );
  await expect(contentField(page)).toHaveValue('');
  await expectStandardColours(page);
});
