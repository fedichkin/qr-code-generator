/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { accordionHeader, openAccordion } from './support/accordion';
import { chooseShape, shapeRadio } from './support/dot-shape';
import { colorGroup } from './support/readability';

/*
 * c3-redesign spec §5 AC-14 and §6 «Робота під production-політикою безпеки»: from the very first
 * request on, nothing goes to another site, nothing breaks the page's policy and nothing is kept.
 * The back/forward cache needs the full Chromium without Playwright's flag (see colors-bfcache).
 */

test.use({
  channel: 'chromium',
  launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] },
});

const field = (page: Page) => page.getByRole('textbox', { name: 'Text or link' });

/** Listens before the first navigation: requests to other sites, and policy violations. */
async function listen(page: Page, origin: string) {
  const foreign: string[] = [];
  const violations: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (!['data:', 'blob:'].includes(url.protocol) && url.origin !== origin) foreign.push(url.href);
  });
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      console.error(`Content Security Policy: ${event.effectiveDirective} ${event.blockedURI}`);
    });
    const flag = window as unknown as { __restored?: boolean };
    addEventListener('pageshow', (event) => (flag.__restored = event.persisted));
    addEventListener('pagehide', () => delete flag.__restored);
  });
  return { foreign, violations };
}

async function expectNothingKept(page: Page, url: string) {
  expect(page.url()).toBe(url);
  expect(
    await page.evaluate(async () => ({
      local: localStorage.length,
      session: sessionStorage.length,
      cookie: document.cookie,
      databases: (await indexedDB.databases()).length,
      caches: (await caches.keys()).length,
      historyState: history.state as unknown,
    })),
  ).toEqual({ local: 0, session: 0, cookie: '', databases: 0, caches: 0, historyState: null });
}

for (const [script, content] of [
  ['Latin', 'https://example.com/private'],
  ['Cyrillic', 'Привіт, світ'],
] as const) {
  test(`with ${script} content: no other site, no violation, nothing kept; a reload starts afresh (AC-14)`, async ({
    page,
    baseURL,
  }) => {
    const heard = await listen(page, new URL(baseURL!).origin);
    await page.goto('./');
    const url = page.url();
    await field(page).fill(content);
    await colorGroup(page, 'Module color').getByRole('radio', { name: 'Plum #4b2a4f' }).check();
    await chooseShape(page, 'Circle');
    const file = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PNG' }).click();
    await file;
    await page.waitForLoadState('networkidle');
    await expectNothingKept(page, url);

    await page.reload();
    await expect(field(page)).toHaveValue('');
    await expect(accordionHeader(page, 'Colors')).toHaveAttribute('aria-expanded', 'true');
    await expect(accordionHeader(page, 'Colors')).toHaveAccessibleName(
      'Colors Black, White, Same as module color',
    );
    await expect(accordionHeader(page, 'Shapes')).toHaveAccessibleName(
      'Shapes Square · Square · Square',
    );
    await page.waitForLoadState('networkidle');
    await expectNothingKept(page, url);
    expect(heard.foreign).toEqual([]);
    expect(heard.violations).toEqual([]);
  });
}

test('Back restores the page from the cache: an empty field, the style and the accordion as they were', async ({
  page,
  baseURL,
}) => {
  const heard = await listen(page, new URL(baseURL!).origin);
  await page.goto('./');
  const stylesheet = await page.locator('link[rel="stylesheet"]').getAttribute('href');
  await field(page).fill('Привіт, світ');
  await openAccordion(page, 'Shapes');
  await shapeRadio(page, 'Circle').check();

  await page.goto(new URL(stylesheet!, page.url()).href);
  await page.goBack({ waitUntil: 'commit' });
  await page.waitForFunction(
    () => (window as unknown as { __restored?: boolean }).__restored !== undefined,
  );
  expect(
    await page.evaluate(() => (window as unknown as { __restored?: boolean }).__restored),
    'restored from the back/forward cache',
  ).toBe(true);

  await expect(field(page)).toHaveValue('');
  await expect(page.getByRole('img', { name: 'Example QR code', exact: true })).toBeVisible();
  await expect(accordionHeader(page, 'Shapes')).toHaveAttribute('aria-expanded', 'true');
  await expect(shapeRadio(page, 'Circle')).toBeChecked();
  expect(heard.foreign).toEqual([]);
  expect(heard.violations).toEqual([]);
});
