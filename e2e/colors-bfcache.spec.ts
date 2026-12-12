/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';

/*
 * qr-colors spec §5 AC-11: a back/forward restore keeps the applied pair while the content is gone.
 * Playwright launches Chromium with --disable-back-forward-cache, so `persisted` would always be
 * false and the restore path would never run (review F7). This file launches the full Chromium
 * build (the default headless shell never restores from the bfcache) without that flag. A restore
 * fires no `load`, so Back waits only for the commit. Against the production build.
 */

test.use({
  channel: 'chromium',
  launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] },
});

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

async function applyPlumOnSage(page: Page) {
  await group(page, 'Module color').getByRole('radio', { name: 'Plum #4b2a4f' }).check();
  await group(page, 'Background color').getByRole('radio', { name: 'Sage #e3eedb' }).check();
  await expect(hexField(page, 'Module color')).toHaveValue('#4b2a4f');
  await expect(hexField(page, 'Background color')).toHaveValue('#e3eedb');
}

test('Back from another page restores from the bfcache: the content is gone, the applied colors stay', async ({
  page,
}) => {
  await page.addInitScript(() => {
    const flag = window as unknown as { __restored?: boolean };
    addEventListener('pageshow', (event) => {
      flag.__restored = event.persisted;
    });
    // A restore brings back this same heap, with `false` from the first load: clear it on leaving,
    // so the wait below ends only at the restore's own pageshow (review R-G6).
    addEventListener('pagehide', () => {
      delete flag.__restored;
    });
  });
  await page.goto('./');
  const stylesheet = await page.locator('link[rel="stylesheet"]').getAttribute('href');
  await contentField(page).fill('https://example.com');
  await applyPlumOnSage(page);

  await page.goto(new URL(stylesheet!, page.url()).href);
  await page.goBack({ waitUntil: 'commit' });

  await page.waitForFunction(
    () => (window as unknown as { __restored?: boolean }).__restored !== undefined,
  );
  expect(await page.evaluate(() => (window as unknown as { __restored: boolean }).__restored)).toBe(
    true,
  );
  await expect(contentField(page)).toHaveValue('');
  await expect(page.getByRole('img', { name: 'Example QR code', exact: true })).toBeVisible();
  await expect(hexField(page, 'Module color')).toHaveValue('#4b2a4f');
  await expect(hexField(page, 'Background color')).toHaveValue('#e3eedb');
  expect(await previewFills(page)).toEqual(['#e3eedb', '#4b2a4f']);
});
