/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { applyPair, contentField, hexField, showCurrent } from './support/dot-shape';
import { previewMarkup } from './support/download';
import { applyPupil, chooseEyes, frameRadio, pupilHex, pupilRadio } from './support/eyes';

/*
 * eye-style spec §5 AC-14: a back/forward restore keeps the eye shapes and the pupil colour (and
 * the other colours) while the content is gone. Playwright launches Chromium with
 * --disable-back-forward-cache, and the default headless shell never restores from the bfcache, so
 * this file launches the full Chromium build without that flag (as dot-shape-bfcache.spec.ts).
 * Against the production build.
 */

test.use({
  channel: 'chromium',
  launchOptions: { ignoreDefaultArgs: ['--disable-back-forward-cache'] },
});

const CONTENT = 'https://example.com';

test('Back from another page restores from the bfcache: the content is gone, eyes and pupil colour stay (AC-14)', async ({
  page,
}) => {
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
  await showCurrent(page, CONTENT);
  await applyPair(page, { module: '#4b2a4f', background: '#e3eedb' });
  await applyPupil(page, '#c8553d');
  await chooseEyes(page, 'Circle', 'Rounded');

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
  await openAccordion(page, 'Shapes');
  await expect(frameRadio(page, 'Circle')).toBeChecked();
  await expect(pupilRadio(page, 'Rounded')).toBeChecked();
  await openAccordion(page, 'Colors');
  await expect(pupilHex(page)).toHaveValue('#c8553d');
  const demo = await previewMarkup(page, 'Example QR code');
  expect(demo).toMatch(/<path [^>]*d="[^"]*a3\.5 3\.5/);
  expect(demo).toMatch(/<path fill="#c8553d"[^>]*d="[^"]*a0\.75 0\.75/);
  await expect(hexField(page, 'Module color')).toHaveValue('#4b2a4f');
  await expect(hexField(page, 'Background color')).toHaveValue('#e3eedb');
  const stored = await page.evaluate(() => [localStorage.length, sessionStorage.length]);
  expect(stored).toEqual([0, 0]);
});
