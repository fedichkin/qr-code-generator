/// <reference lib="dom" />
import { expect, test, type Locator, type Page } from '@playwright/test';
import { accordionHeader, type AccordionName } from './support/accordion';
import { download } from './support/download';
import { showCurrent } from './support/dot-shape';
import { barWarning, scrollSquareBottomTo } from './support/preview-bar';
import {
  applyHex,
  colorGroup,
  hexField,
  hexSlot,
  SAME_COLORS,
  TEXT,
  warningItems,
} from './support/readability';

/*
 * c3-redesign US-04 (review F2): a hex code that is typed but not applied yet, and a tap elsewhere in
 * the settings. Applying it can bring up the warning, which pushes the settings down while the card's
 * actions are on screen (ADR-0002): the tap must still reach what was tapped. Real touches: only they
 * show where the browser sends the click.
 */

const RISKY = '#dddddd';

/** A tap where the control is now, with no scrolling and no waiting for it to be still. */
async function touch(page: Page, control: Locator) {
  const box = (await control.boundingBox())!;
  await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
]) {
  test.describe(`phone ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    test.beforeEach(async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, 'https://example.com');
      const field = hexField(page, 'Module color');
      // The field near the bottom: the card's actions are still on screen.
      await field.evaluate((f) =>
        scrollBy({ top: f.getBoundingClientRect().bottom - innerHeight + 40, behavior: 'instant' }),
      );
      await field.tap();
      await field.fill(RISKY);
      await expect(page.getByRole('button', { name: 'Download PNG' })).toBeInViewport();
    });

    test('a swatch of the same group is chosen by the first tap', async ({ page }) => {
      const swatch = colorGroup(page, 'Module color').getByRole('radio', { name: /^Burgundy/ });
      await touch(page, swatch);
      await expect(swatch).toBeChecked();
      await expect(warningItems(page)).toHaveCount(0);
    });

    test('a swatch of another group is chosen, and the typed color is applied too', async ({
      page,
    }) => {
      const swatch = colorGroup(page, 'Background color').getByRole('radio', { name: /^Cream/ });
      await swatch.scrollIntoViewIfNeeded();
      await touch(page, swatch);
      await expect(swatch).toBeChecked();
      await expect(hexField(page, 'Module color')).toHaveValue(RISKY);
      await expect(warningItems(page)).toHaveText([TEXT.moduleDarker]);
    });

    test('an accordion header answers the first tap, and the color is applied', async ({
      page,
    }) => {
      const header = accordionHeader(page, 'Colors');
      await touch(page, header);
      await expect(header).toHaveAttribute('aria-expanded', 'false');
      await expect(header).toHaveAccessibleName(`Colors ${RISKY}, White, Same as module color`);
      await expect(warningItems(page)).toHaveText([TEXT.moduleDarker]);
    });

    test('a download button still saves the color just typed (qr-colors AC-02)', async ({
      page,
    }) => {
      const { bytes } = await download(page, 'SVG');
      expect(bytes.toString()).toContain(RISKY);
    });
  });

  test.describe(`phone ${viewport.width}×${viewport.height}, the pressed header (AC-03, review G2)`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    /** Types the risky code, puts the header at `y` and returns how far a tap on it moves it. */
    async function shift(page: Page, name: AccordionName, y: number) {
      await hexField(page, 'Module color').tap();
      await hexField(page, 'Module color').fill(RISKY);
      const header = accordionHeader(page, name);
      const top = () => header.evaluate((b) => b.getBoundingClientRect().top);
      await header.evaluate(
        (b, to) => scrollBy({ top: b.getBoundingClientRect().top - to, behavior: 'instant' }),
        y,
      );
      const before = await top();
      const expanded = await header.getAttribute('aria-expanded');
      await touch(page, header);
      await expect(header).not.toHaveAttribute('aria-expanded', expanded!);
      await expect(warningItems(page)).toHaveText([TEXT.moduleDarker]);
      // The bar comes back only after the press, and with it may come a scroll (review I1).
      await page.waitForTimeout(600);
      return Math.abs((await top()) - before);
    }

    test.beforeEach(async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, 'https://example.com');
    });

    test('«Shapes» stays, with the download actions above the screen', async ({ page }) => {
      expect(await shift(page, 'Shapes', 300)).toBeLessThanOrEqual(1);
    });

    test('«Colors» stays, with the download actions on screen', async ({ page }) => {
      expect(await shift(page, 'Colors', viewport.height - 80)).toBeLessThanOrEqual(1);
    });

    for (const below of [1, 4, 7]) {
      test(`«Colors» stays ${below}px under where the warning comes up (review I1)`, async ({
        page,
      }) => {
        // Where the warning will end: measured on the same color, applied and taken back.
        await applyHex(page, 'Module color', RISKY);
        await hexField(page, 'Module color').blur();
        await scrollSquareBottomTo(page, -100);
        await expect(barWarning(page)).toBeVisible();
        const box = (await barWarning(page).boundingBox())!;
        await applyHex(page, 'Module color', '#000000');
        await expect(warningItems(page)).toHaveCount(0);
        expect(await shift(page, 'Colors', box.y + box.height + below)).toBeLessThanOrEqual(1);
      });
    }

    test('«Colors» stays when the tap leaves focus in the field, as in Safari', async ({
      page,
    }) => {
      await page.evaluate(() => addEventListener('mousedown', (e) => e.preventDefault(), true));
      expect(await shift(page, 'Colors', 300)).toBeLessThanOrEqual(1);
    });
  });
}

/* A typed code is applied before the pressed control acts, as in v1 (qr-colors AC-02, review G3). */
for (const [typedIn, code, pressedIn, swatch, kept] of [
  ['Background color', '#7a1f2b', 'Module color', /^Burgundy/, '#000000'],
  ['Module color', '#fff6dc', 'Background color', /^Cream/, '#ffffff'],
] as const) {
  test(`${code} typed in «${typedIn}» wins over the same swatch pressed in «${pressedIn}»`, async ({
    page,
  }) => {
    await page.goto('./');
    await showCurrent(page, 'https://example.com');
    await hexField(page, typedIn).fill(code);
    await colorGroup(page, pressedIn).getByRole('radio', { name: swatch }).click();
    await expect(hexField(page, pressedIn)).toHaveValue(kept);
    await expect(hexField(page, typedIn)).toHaveValue(code);
    await expect(await hexSlot(page, pressedIn)).toHaveText(SAME_COLORS);
    await expect(await hexSlot(page, typedIn)).toHaveText('');
    await expect(
      colorGroup(page, pressedIn).getByRole('radio', { name: swatch }),
    ).not.toBeChecked();
  });
}

/*
 * At the end of the page the warning is part of what keeps the page long: when it goes, neither the
 * code nor the download actions may move (spec §6, ADR-0002, review H1).
 */
for (const { touch: isTouch, ...viewport } of [
  { width: 1280, height: 800, touch: false },
  { width: 1440, height: 900, touch: false },
  { width: 767, height: 1024, touch: true },
]) {
  test.describe(`the end of the page, ${viewport.width}×${viewport.height} (review H1)`, () => {
    test.use({ viewport, hasTouch: isTouch, isMobile: isTouch });

    const toEnd = (page: Page) =>
      page.evaluate(() =>
        scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
      );
    /** A press where the button is now: Playwright's own click would wait and scroll. */
    async function press(page: Page, name: string) {
      const button = page.getByRole('button', { name, exact: true });
      const box = (await button.boundingBox())!;
      const at = [box.x + box.width / 2, box.y + box.height / 2] as const;
      if (isTouch) await page.touchscreen.tap(...at);
      else await page.mouse.click(...at);
    }

    test.beforeEach(async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, 'https://example.com');
      await hexField(page, 'Module color').fill(RISKY);
      await hexField(page, 'Module color').press('Enter');
      await expect(warningItems(page)).toHaveText([TEXT.moduleDarker]);
    });

    test('a warning that goes moves neither code nor actions', async ({ page }) => {
      await toEnd(page);
      const tops = () =>
        page.evaluate(() =>
          [...document.querySelectorAll('[aria-label="Preview"] :is([role="img"], button)')].map(
            (el) => el.getBoundingClientRect().top,
          ),
        );
      const before = await tops();
      expect(before).toHaveLength(3);
      await expect(page.getByRole('button', { name: 'Download SVG' })).toBeInViewport();
      await press(page, 'Reset colors');
      await expect(warningItems(page)).toHaveCount(0);
      const after = await tops();
      after.forEach((top, i) => expect(Math.abs(top - before[i]!)).toBeLessThan(0.5));
    });

    for (const format of ['PNG', 'SVG'] as const) {
      test(`«Download ${format}» saves a file though the typed color takes the warning away`, async ({
        page,
      }) => {
        await hexField(page, 'Module color').fill('#000000');
        await toEnd(page);
        const saved = page.waitForEvent('download', { timeout: 5000 });
        await press(page, `Download ${format}`);
        await saved;
        await expect(warningItems(page)).toHaveCount(0);
      });
    }
  });
}

/* A color picked on a screen higher than the page must not leave empty room under it (review I6). */
for (const [name, high, low] of [
  ['a tablet turned', { width: 1024, height: 1366 }, { width: 1366, height: 1024 }],
  ['a window made lower', { width: 1920, height: 1200 }, { width: 1920, height: 960 }],
] as const) {
  test(`the page ends where it did after a color and ${name}`, async ({ page }) => {
    await page.setViewportSize(low);
    await page.goto('./');
    await showCurrent(page, 'https://example.com');
    const height = () => page.evaluate(() => document.querySelector('main')!.offsetHeight);
    const own = await height();
    await page.setViewportSize(high);
    await colorGroup(page, 'Module color')
      .getByRole('radio', { name: /^Burgundy/ })
      .click();
    await page.setViewportSize(low);
    await expect.poll(height).toBe(own);
  });
}
