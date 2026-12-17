/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { TOO_LONG } from './support/content';
import { heldPngs, holdPng, releasePng, statusLine } from './support/download';

/*
 * spec §5 AC-03, AC-08, AC-09 (screens.md SCR-01 states error · png-failed, loading · preparing).
 * No fixed waits: PNG timing is driven by a held `toBlob` and, where time matters, `page.clock`.
 */

const PNG_FAILED = "Couldn't create the PNG. Try again or download the SVG.";
const TYPE_FIRST = 'Type some text first to download your code.';
const SHORTEN = 'Shorten the text to download your code.';
const CONTENT = 'https://example.com';

type TestWindow = Window & { __regionTexts: string[] };

function field(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

/** The last Tab stop of the settings: the checked shape of the Pupil shape group (eye-style). */
function lastSetting(page: Page) {
  return page.getByRole('group', { name: 'Pupil shape' }).getByRole('radio', { checked: true });
}

function button(page: Page, format: 'SVG' | 'PNG') {
  return page.getByRole('button', { name: `Download ${format}`, exact: true });
}

function preview(page: Page) {
  return page.getByRole('img', { name: 'QR code for your text', exact: true });
}

/** Counts the browser's download events from now on. */
function countDownloads(page: Page) {
  const downloads: string[] = [];
  page.on('download', (event) => downloads.push(event.suggestedFilename()));
  return downloads;
}

/** Records the text of the hidden download live region after every change, empty ones included. */
async function recordRegion(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as TestWindow;
    // The download actions' own region: the readability warning has one too, earlier in the DOM.
    const svgButton = [...document.querySelectorAll('button')].find(
      (b) => b.textContent === 'Download SVG',
    )!;
    const region = svgButton
      .closest('div:has(> [aria-live])')!
      .querySelector('[aria-live="polite"][aria-atomic="true"]')!;
    w.__regionTexts = [];
    new MutationObserver(() => w.__regionTexts.push(region.textContent ?? '')).observe(region, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  return () => page.evaluate(() => (window as unknown as TestWindow).__regionTexts);
}

/** Records every announcement: each non-empty text the hidden download live region gets. */
async function recordAnnouncements(page: Page) {
  const texts = await recordRegion(page);
  return async () => (await texts()).filter(Boolean);
}

async function showCurrent(page: Page) {
  await page.goto('./');
  await field(page).fill(CONTENT);
  await expect(preview(page)).toBeVisible();
}

test('AC-03 png-failed: explains the failure, saves nothing, keeps field and preview, then SVG still works', async ({
  page,
}) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.toBlob = function (callback) {
      callback(null);
    };
  });
  await showCurrent(page);
  const downloads = countDownloads(page);
  const announced = await recordAnnouncements(page);
  const before = await preview(page).innerHTML();

  await button(page, 'PNG').click();

  await expect(await statusLine(page)).toHaveText(PNG_FAILED);
  await expect.poll(announced).toEqual([PNG_FAILED]);
  expect(downloads).toEqual([]);
  await expect(field(page)).toHaveValue(CONTENT);
  expect(await preview(page).innerHTML()).toBe(before);
  await expect(button(page, 'PNG')).not.toHaveAttribute('aria-disabled');
  await expect(button(page, 'SVG')).not.toHaveAttribute('aria-disabled');

  const svg = page.waitForEvent('download');
  await button(page, 'SVG').click();
  expect((await svg).suggestedFilename()).toBe('qr-code.svg');
});

test('AC-03 png-timeout: explains the failure at 5 s and discards a PNG that comes later', async ({
  page,
}) => {
  await page.clock.install();
  await holdPng(page);
  await showCurrent(page);
  const downloads = countDownloads(page);
  const announced = await recordAnnouncements(page);

  await button(page, 'PNG').click();
  await expect.poll(() => heldPngs(page)).toBe(1);
  await expect(button(page, 'PNG')).toHaveAttribute('aria-disabled', 'true');
  // `clock.install` lets time flow, so the exact 4 999 / 5 000 ms edge is left to the unit test
  // (browserDownload.test.ts); here the deadline is simply reached.
  await page.clock.runFor(5_000);

  await expect(await statusLine(page)).toHaveText(PNG_FAILED);
  await expect(button(page, 'PNG')).not.toHaveAttribute('aria-disabled');
  await page.clock.runFor(100);
  await expect.poll(announced).toEqual([PNG_FAILED]);

  await releasePng(page);
  await page.clock.runFor(1_000);
  await expect(await statusLine(page)).toHaveText(PNG_FAILED);
  expect(downloads).toEqual([]);
  expect(await announced()).toEqual([PNG_FAILED]);
});

test('AC-08 keyboard: Tab reaches both actions, focus stays on PNG, presses while preparing make one file', async ({
  page,
}) => {
  await holdPng(page);
  await showCurrent(page);
  const downloads = countDownloads(page);
  const announced = await recordAnnouncements(page);

  // Since eye-style the settings end with the Pupil shape group, whose Tab stop is the checked
  // shape; the next stop is the first action.
  await lastSetting(page).focus();
  await page.keyboard.press('Tab');
  await expect(button(page, 'SVG')).toBeFocused();
  const svg = page.waitForEvent('download');
  await page.keyboard.press('Enter');
  await svg;
  // A newer result replaces an announcement still pending, so let the SVG one land first.
  await expect.poll(announced).toEqual(['SVG download started.']);

  await page.keyboard.press('Tab');
  await expect(button(page, 'PNG')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button(page, 'PNG')).toHaveAttribute('aria-disabled', 'true');
  await expect(button(page, 'PNG')).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await page.keyboard.press('Shift+Tab');
  await expect(button(page, 'SVG')).toHaveAttribute('aria-disabled', 'true');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');

  const png = page.waitForEvent('download');
  await releasePng(page);
  await png;

  await expect(button(page, 'PNG')).toBeFocused();
  await expect(await statusLine(page)).toHaveText('PNG download started.');
  await expect.poll(announced).toEqual(['SVG download started.', 'PNG download started.']);
  expect(downloads).toEqual(['qr-code.svg', 'qr-code.png']);
  expect(await heldPngs(page)).toBe(0);
});

test('AC-08 unavailable: Tab reaches both actions with their reason, and no press does anything', async ({
  page,
}) => {
  await page.goto('./');
  const downloads = countDownloads(page);
  const announced = await recordAnnouncements(page);

  await lastSetting(page).focus();
  for (const format of ['SVG', 'PNG'] as const) {
    await page.keyboard.press('Tab');
    await expect(button(page, format)).toBeFocused();
    await expect(button(page, format)).toHaveAttribute('aria-disabled', 'true');
    await expect(button(page, format)).toHaveAccessibleDescription(TYPE_FIRST);
    const scrollY = await page.evaluate(() => window.scrollY);
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    // Playwright waits for an aria-disabled button to become enabled; a real mouse click does not.
    await button(page, format).click({ force: true });
    expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
  }

  await expect(await statusLine(page)).toHaveText(TYPE_FIRST);
  expect(downloads).toEqual([]);
  expect(await announced()).toEqual([]);
});

test('announces each result exactly once, also the same text twice in a row', async ({ page }) => {
  await showCurrent(page);
  const regionTexts = await recordRegion(page);

  for (let i = 0; i < 2; i++) {
    const file = page.waitForEvent('download');
    await button(page, 'SVG').click();
    await file;
    await expect.poll(async () => (await regionTexts()).filter(Boolean)).toHaveLength(i + 1);
  }

  // The region is emptied before the repeat, so a screen reader hears the same text again.
  expect(await regionTexts()).toEqual(['SVG download started.', '', 'SVG download started.']);
});

test('AC-09: a reason outranks the result in the line, the result is still announced once', async ({
  page,
}) => {
  await holdPng(page);
  await showCurrent(page);
  const downloads = countDownloads(page);
  const announced = await recordAnnouncements(page);

  await button(page, 'PNG').click();
  await field(page).fill(TOO_LONG);
  await expect(await statusLine(page)).toHaveText(SHORTEN);
  const png = page.waitForEvent('download');
  await releasePng(page);
  await png;

  await expect.poll(announced).toEqual(['PNG download started.']);
  await expect(await statusLine(page)).toHaveText(SHORTEN);
  expect(downloads).toEqual(['qr-code.png']);
});

test('AC-09: a confirmation does not time out and goes when the content changes', async ({
  page,
}) => {
  await page.clock.install();
  await showCurrent(page);

  const file = page.waitForEvent('download');
  await button(page, 'SVG').click();
  await file;
  await page.clock.runFor(10_000);
  await expect(await statusLine(page)).toHaveText('SVG download started.');

  await field(page).press('End');
  await field(page).pressSequentially('/');

  await expect(await statusLine(page)).toHaveText('');
});
