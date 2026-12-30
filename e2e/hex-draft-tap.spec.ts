/// <reference lib="dom" />
import { expect, test, type Locator, type Page } from '@playwright/test';
import { accordionHeader } from './support/accordion';
import { download } from './support/download';
import { showCurrent } from './support/dot-shape';
import { colorGroup, hexField, TEXT, warningItems } from './support/readability';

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
}
