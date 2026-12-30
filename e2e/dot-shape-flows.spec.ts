/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { TOO_LONG } from './support/content';
import { previewMarkup } from './support/download';
import {
  applyPair,
  chooseShape,
  contentField,
  hexField,
  shapeRadio,
  showCurrent,
} from './support/dot-shape';

/*
 * dot-shape spec §5 AC-02, AC-06 (screens.md SCR-01 editing · hex-draft, error · too-long).
 * Against the production build.
 */

const CONTENT = 'https://example.com';
const FORMAT = 'Enter 3 or 6 hex digits, with or without #, like #ff6633.';
const SAME = 'Module and background colors must be different.';
const TOO_LONG_TEXT = 'Text is too long for a QR code. Shorten it to update the code.';

/** Distinct fills of a preview SVG, in markup order. */
async function fills(page: Page, name = 'QR code for your text') {
  return [...new Set((await previewMarkup(page, name)).match(/fill="#[0-9a-f]{6}"/g))].map((f) =>
    f.slice(6, 13),
  );
}

async function circles(page: Page, name = 'QR code for your text') {
  return /<path [^>]*d="[^"]*a\.5 \.5/.test(await previewMarkup(page, name));
}

async function slot(page: Page, group: 'Module color' | 'Background color') {
  return page.locator(`[id="${await hexField(page, group).getAttribute('aria-describedby')}"]`);
}

test.describe('AC-02: shape and colours are independent', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
    await showCurrent(page, CONTENT);
  });

  test('Circle stays through a swatch, a hex code, Swap colors and Reset colors', async ({
    page,
  }) => {
    await chooseShape(page, 'Circle');

    await openAccordion(page, 'Colors');
    await page
      .getByRole('group', { name: 'Module color', exact: true })
      .getByRole('radio', { name: 'Plum #4b2a4f' })
      .check();
    expect(await circles(page)).toBe(true);
    await applyPair(page, { module: '#2a1e16', background: '#fde8d7' });
    expect(await circles(page)).toBe(true);
    await page.getByRole('button', { name: 'Swap colors' }).click();
    expect(await fills(page)).toEqual(['#2a1e16', '#fde8d7']);
    expect(await circles(page)).toBe(true);
    await page.getByRole('button', { name: 'Reset colors' }).click();

    await openAccordion(page, 'Shapes');
    await expect(shapeRadio(page, 'Circle')).toBeChecked();
    expect(await circles(page)).toBe(true);
    expect(await fills(page)).toEqual(['#ffffff', '#000000']);
  });

  test('changing the shape keeps the colours', async ({ page }) => {
    await applyPair(page, { module: '#7a1f2b', background: '#e3eedb' });

    for (const name of ['Rounded', 'Circle', 'Square'] as const) {
      await chooseShape(page, name);
      expect(await fills(page), name).toEqual(['#e3eedb', '#7a1f2b']);
      await openAccordion(page, 'Colors');
      await expect(hexField(page, 'Module color')).toHaveValue('#7a1f2b');
      await expect(hexField(page, 'Background color')).toHaveValue('#e3eedb');
    }
  });

  test('a click on Circle applies a typed valid code first, then the shape', async ({ page }) => {
    await hexField(page, 'Module color').fill('#7a1f2b');

    await openAccordion(page, 'Shapes');
    await shapeRadio(page, 'Circle').click();

    await expect(shapeRadio(page, 'Circle')).toBeChecked();
    expect(await fills(page)).toEqual(['#ffffff', '#7a1f2b']);
    expect(await circles(page)).toBe(true);
    await openAccordion(page, 'Colors');
    await expect(hexField(page, 'Module color')).toHaveValue('#7a1f2b');
  });

  test('a click on Circle keeps a typed invalid code with its explanation, and applies the shape', async ({
    page,
  }) => {
    await hexField(page, 'Module color').fill('orange');

    await openAccordion(page, 'Shapes');
    await shapeRadio(page, 'Circle').click();

    await expect(shapeRadio(page, 'Circle')).toBeChecked();
    expect(await circles(page)).toBe(true);
    await openAccordion(page, 'Colors');
    await expect(hexField(page, 'Module color')).toHaveValue('orange');
    await expect(await slot(page, 'Module color')).toHaveText(FORMAT);
    expect(await fills(page)).toEqual(['#ffffff', '#000000']);
  });

  test('a code equal to the other colour is explained and the shape still applies', async ({
    page,
  }) => {
    await hexField(page, 'Background color').fill('#000000');

    await openAccordion(page, 'Shapes');
    await shapeRadio(page, 'Rounded').click();

    await expect(shapeRadio(page, 'Rounded')).toBeChecked();
    await openAccordion(page, 'Colors');
    await expect(await slot(page, 'Background color')).toHaveText(SAME);
    expect(await fills(page)).toEqual(['#ffffff', '#000000']);
  });

  test('Tab out of the hex field applies the code, then arrows reach Circle', async ({ page }) => {
    await hexField(page, 'Module color').fill('#9a3b12');
    await hexField(page, 'Module color').press('Tab');
    expect(await fills(page)).toEqual(['#ffffff', '#9a3b12']);

    await page.getByRole('button', { name: 'Swap colors' }).focus();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('ArrowLeft');

    await expect(shapeRadio(page, 'Circle')).toBeChecked();
    expect(await circles(page)).toBe(true);
    expect(await fills(page)).toEqual(['#ffffff', '#9a3b12']);
  });
});

test.describe('AC-02 on a phone: a tap on Circle applies a typed code first', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('valid code + tap', async ({ page }) => {
    await page.goto('./');
    await showCurrent(page, CONTENT);
    await hexField(page, 'Background color').fill('#fde8d7');

    await openAccordion(page, 'Shapes');
    await shapeRadio(page, 'Circle').scrollIntoViewIfNeeded();
    await shapeRadio(page, 'Circle').tap();

    await expect(shapeRadio(page, 'Circle')).toBeChecked();
    expect(await fills(page)).toEqual(['#fde8d7', '#000000']);
    expect(await circles(page)).toBe(true);
  });
});

test.describe('AC-06: outdated code and no code', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
  });

  test('the outdated code takes the shape, stays dimmed, with one explanation and no actions', async ({
    page,
  }) => {
    await showCurrent(page, CONTENT);
    await contentField(page).fill(TOO_LONG);
    await expect(page.getByRole('img', { name: 'Outdated QR code', exact: true })).toBeVisible();

    await chooseShape(page, 'Circle');

    expect(await circles(page, 'Outdated QR code')).toBe(true);
    await expect(page.getByText('Outdated', { exact: true })).toBeVisible();
    await expect(page.getByText(TOO_LONG_TEXT)).toHaveCount(1);
    for (const format of ['SVG', 'PNG']) {
      await expect(page.getByRole('button', { name: `Download ${format}` })).toHaveAttribute(
        'aria-disabled',
        'true',
      );
    }

    await contentField(page).fill(CONTENT);
    await expect(
      page.getByRole('img', { name: 'QR code for your text', exact: true }),
    ).toBeVisible();
    expect(await circles(page)).toBe(true);
  });

  test('no code stays no code when the shape changes', async ({ page }) => {
    await contentField(page).fill(TOO_LONG);
    const none = page.getByRole('img', { name: 'No QR code', exact: true });
    await expect(none).toBeVisible();
    const before = await none.innerHTML();

    await chooseShape(page, 'Circle');

    await expect(none).toBeVisible();
    expect(await none.innerHTML()).toBe(before);
    await expect(none.locator('svg')).toHaveCount(0);
    await expect(page.getByText(TOO_LONG_TEXT)).toHaveCount(1);
  });
});
