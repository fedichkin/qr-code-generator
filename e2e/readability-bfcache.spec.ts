/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import {
  TEXT,
  announcer,
  hexField,
  recordAnnouncements,
  warningItems,
} from './support/readability';

/*
 * readability-warning spec §5 AC-12: after Back the browser restores the page from the bfcache —
 * the colors stay as in step 4 and the warning matches them, but the restored warning is not
 * announced again. Playwright launches Chromium with --disable-back-forward-cache; this file
 * launches the full Chromium build without it (as colors-bfcache.spec.ts). Against the production
 * build.
 */

test.use({
  channel: 'chromium',
  launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] },
});

const field = (page: Page) => page.getByRole('textbox', { name: 'Text or link' });

test('Back restores the colors and their warning, without a new announcement', async ({ page }) => {
  await page.addInitScript(() => {
    const flag = window as unknown as { __restored?: boolean };
    addEventListener('pageshow', (event) => {
      flag.__restored = event.persisted;
    });
    addEventListener('pagehide', () => {
      delete flag.__restored;
    });
  });
  await page.goto('./');
  const stylesheet = await page.locator('link[rel="stylesheet"]').getAttribute('href');
  await field(page).fill('https://example.com');
  await page.getByRole('button', { name: 'Swap colors' }).click();
  await expect(warningItems(page)).toHaveText([TEXT.inversion]);
  const spoken = await announcer(page).textContent();
  const announced = await recordAnnouncements(page);

  await page.goto(new URL(stylesheet!, page.url()).href);
  await page.goBack({ waitUntil: 'commit' });
  await page.waitForFunction(
    () => (window as unknown as { __restored?: boolean }).__restored !== undefined,
  );
  expect(await page.evaluate(() => (window as unknown as { __restored: boolean }).__restored)).toBe(
    true,
  );

  await expect(field(page)).toHaveValue('');
  await expect(hexField(page, 'Module color')).toHaveValue('#ffffff');
  await expect(warningItems(page)).toHaveText([TEXT.inversion]);
  // Same heap: the recorder survived the restore and saw nothing written.
  expect(await announced()).toEqual([]);
  await expect(announcer(page)).toHaveText(spoken ?? '');
});
