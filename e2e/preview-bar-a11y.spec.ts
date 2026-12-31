/// <reference lib="dom" />
import { expect, test, type Locator, type Page } from '@playwright/test';
import { accordionHeader, openAccordion } from './support/accordion';
import { MAX_CONTENT_BYTES } from './support/content';
import { frameRadio } from './support/eyes';
import { shapeRadio, showCurrent } from './support/dot-shape';
import { expectWhollyVisible, tapsGiveNoFocus, tapsLeaveFocus } from './support/layout';
import { barThumbnail, barWarning, expectBar, scrollSquareBottomTo } from './support/preview-bar';
import {
  announcementOf,
  colorGroup,
  firePicker,
  hexField,
  picker,
  recordAnnouncements,
  TEXT,
  warningItems,
} from './support/readability';

/*
 * c3-redesign spec §5 AC-06, AC-08 and §6 «Телефон», «Озвучування»: on a phone no focused control
 * is hidden by the preview bar or the warning under it, whichever way the focus comes, and the bar
 * adds no announcement to the card's one.
 */

/** WCAG 1.4.12: taller text makes the warning under the bar taller too. */
const TEXT_SPACING = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important;
  word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }`;

const REASONS = { 0: [], 1: ['#ffffff', '#000000'], 4: ['#999999', '#777777', '#555555'] } as const;

async function setReasons(page: Page, count: 0 | 1 | 4) {
  const [module, background, pupil] = REASONS[count];
  if (count === 1) {
    await page
      .getByRole('button', { name: 'Swap colors' })
      .evaluate((b) => (b as HTMLButtonElement).click());
  } else if (count === 4) {
    await firePicker(picker(page, 'Background color'), background!, 'change');
    await firePicker(picker(page, 'Module color'), module!, 'change');
    await firePicker(picker(page, 'Pupil color'), pupil!, 'change');
  }
  await expect(warningItems(page)).toHaveCount(count);
}

const focusName = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    return `${el.closest('fieldset')?.querySelector('legend')?.textContent ?? ''} ${
      el.getAttribute('aria-label') ?? el.getAttribute('value') ?? el.textContent ?? ''
    }`.trim();
  });

/** Every stop from the «Colors» header to the end of the page and back, arrows in each group. */
async function walk(page: Page, stops: string[]) {
  await accordionHeader(page, 'Colors').focus();
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press(key);
      const inSettings = await page.evaluate(
        () => !!document.activeElement!.closest('fieldset, [aria-expanded], [role="region"]'),
      );
      if (!inSettings) break;
      const name = await focusName(page);
      stops.push(name);
      await expectWhollyVisible(page.locator(':focus'), `${key}: ${name}`);
    }
    // The next leg starts from the last control of the settings.
    if (key === 'Tab') {
      await page
        .locator('main [aria-expanded], main fieldset input')
        .filter({ visible: true })
        .last()
        .focus();
    }
  }
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
]) {
  for (const spacing of [false, true]) {
    test.describe(`${viewport.width}×${viewport.height}${spacing ? ' with WCAG 1.4.12 text spacing' : ''}`, () => {
      // The override is injected as a <style> tag, which the page's CSP would refuse.
      test.use({ viewport, hasTouch: true, isMobile: true, bypassCSP: spacing });

      for (const reasons of [0, 1, 4] as const) {
        test(`with ${reasons} reasons no focused control is covered, forwards or backwards (AC-08)`, async ({
          page,
        }) => {
          await page.goto('./');
          await showCurrent(page, 'https://example.com');
          if (spacing) await page.addStyleTag({ content: TEXT_SPACING });
          await setReasons(page, reasons);

          const stops: string[] = [];
          await walk(page, stops);
          await openAccordion(page, 'Shapes');
          await walk(page, stops);

          for (const group of ['Module color', 'Pupil color', 'Dot shape', 'Pupil shape']) {
            expect(stops.filter((stop) => stop.startsWith(group)).length, group).toBeGreaterThan(1);
          }
          expect(stops.filter((stop) => stop.startsWith('Shapes')).length).toBeGreaterThan(1);
        });
      }

      test('arrows inside the groups keep every swatch and shape clear of the bar (AC-08)', async ({
        page,
      }) => {
        await page.goto('./');
        await showCurrent(page, 'https://example.com');
        if (spacing) await page.addStyleTag({ content: TEXT_SPACING });
        await setReasons(page, 4);
        for (const group of ['Module color', 'Background color', 'Pupil color'] as const) {
          await colorGroup(page, group).getByRole('radio').first().focus();
          for (let i = 0; i < 6; i++) {
            await page.keyboard.press('ArrowRight');
            await expectWhollyVisible(page.locator(':focus'), `${group}: ${await focusName(page)}`);
          }
        }
        await openAccordion(page, 'Shapes');
        for (const radio of [shapeRadio(page, 'Square'), frameRadio(page, 'Square')]) {
          await radio.focus();
          for (let i = 0; i < 3; i++) {
            await page.keyboard.press('ArrowRight');
            await expectWhollyVisible(page.locator(':focus'), await focusName(page));
          }
        }
      });
    });
  }
}

/* The change that brings the warning up is made by the focused control itself (review H3). */
for (const viewport of [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
]) {
  test.describe(`${viewport.width}×${viewport.height}, a new warning (AC-08, review H3)`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    async function putAt(control: Locator, y: number) {
      const top = await control.evaluate((el, to) => {
        // On a high screen the page would end before the control gets there.
        document.body.style.paddingBottom = '400px';
        scrollBy({ top: el.getBoundingClientRect().top - to, behavior: 'instant' });
        return el.getBoundingClientRect().top;
      }, y);
      expect(Math.abs(top - y), 'the control is where the warning comes up').toBeLessThanOrEqual(1);
    }

    /** The new warning is there, and the control that has focus is clear of it. */
    async function expectFocusClear(page: Page) {
      await expect(barWarning(page)).toBeVisible();
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 50))));
      await expectWhollyVisible(page.locator(':focus'), await focusName(page));
    }

    test.beforeEach(async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, 'https://example.com');
      await page.getByRole('textbox', { name: 'Text or link' }).blur();
    });

    test('does not cover the swatch whose tap brought it up', async ({ page }) => {
      await firePicker(picker(page, 'Background color'), '#7f7f7f', 'change');
      const olive = colorGroup(page, 'Module color').getByRole('radio', { name: /^Olive/ });
      await putAt(olive, 110);
      await expect(warningItems(page)).toHaveCount(0);
      const box = (await olive.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(olive).toBeFocused();
      await expectFocusClear(page);
    });

    test('does not cover the tapped swatch without focus, as in Safari (review I2)', async ({
      page,
    }) => {
      await firePicker(picker(page, 'Background color'), '#7f7f7f', 'change');
      await tapsGiveNoFocus(page);
      const olive = colorGroup(page, 'Module color').getByRole('radio', { name: /^Olive/ });
      await putAt(olive, 110);
      const box = (await olive.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(olive).toBeChecked();
      await expect(barWarning(page)).toBeVisible();
      await page.waitForTimeout(100);
      await expect(page.locator(':focus')).toHaveCount(0);
      await expectWhollyVisible(olive, 'the tapped swatch');
    });

    test('does not cover the tapped swatch while «Text or link» keeps focus (review J1)', async ({
      page,
    }) => {
      await firePicker(picker(page, 'Background color'), '#7f7f7f', 'change');
      await tapsLeaveFocus(page);
      const content = page.getByRole('textbox', { name: 'Text or link' });
      await content.focus();
      const olive = colorGroup(page, 'Module color').getByRole('radio', { name: /^Olive/ });
      await putAt(olive, 110);
      const box = (await olive.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      await expect(olive).toBeChecked();
      await expect(barWarning(page)).toBeVisible();
      await page.waitForTimeout(100);
      await expect(content).toBeFocused();
      await expectWhollyVisible(olive, 'the tapped swatch');
    });

    test('neither moves nor covers the tapped «+» while a hex field keeps focus (review K1)', async ({
      page,
    }) => {
      await tapsLeaveFocus(page);
      const field = hexField(page, 'Module color');
      await field.focus();
      const plus = picker(page, 'Module color');
      await putAt(plus, 110);
      const box = (await plus.boundingBox())!;
      await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
      // The system picker takes its time: the press is long over when the color comes.
      await page.waitForTimeout(600);
      await expect(field).toBeFocused();
      await firePicker(plus, '#dddddd', 'change');
      await expect(warningItems(page)).not.toHaveCount(0);
      await page.waitForTimeout(100);
      const moved = (await plus.boundingBox())!.y - box.y;
      expect(Math.abs(moved), 'the page stands still').toBeLessThanOrEqual(1);
      await field.blur();
      await page.waitForTimeout(100);
      await expectWhollyVisible(plus, 'the tapped «+»');
      await page.mouse.wheel(0, -60);
      await expect(barWarning(page)).toBeVisible();
    });

    test('does not cover the swatch an arrow key has chosen', async ({ page }) => {
      const group = colorGroup(page, 'Module color');
      await group.getByRole('radio', { name: /^Burgundy/ }).click();
      await firePicker(picker(page, 'Background color'), '#999999', 'change');
      await putAt(group.getByRole('radio', { name: /^Burgundy/ }), 114);
      await expect(warningItems(page)).toHaveCount(0);
      await page.keyboard.press('ArrowRight');
      await expect(group.getByRole('radio', { name: /^Rust/ })).toBeFocused();
      await expectFocusClear(page);
    });

    for (const [key, y] of [
      ['Tab', 60],
      ['Shift+Tab', 120],
    ] as const) {
      test(`does not cover the control ${key} goes to from a risky code just typed`, async ({
        page,
      }) => {
        const field = hexField(page, 'Module color');
        await field.fill('#dddddd');
        await putAt(field, y);
        await page.keyboard.press(key);
        await expect(field).not.toBeFocused();
        await expectFocusClear(page);
      });
    }
  });
}

test.describe('announcements while the bar shows (AC-06)', () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });

  test('one polite announcement per finished change, none during a drag, never an assertive one', async ({
    page,
  }) => {
    await page.goto('./');
    await showCurrent(page, 'a'.repeat(MAX_CONTENT_BYTES));
    await scrollSquareBottomTo(page, -100);
    await expectBar(page, 'shown');
    const announced = await recordAnnouncements(page);
    const module = picker(page, 'Module color');

    for (const value of ['#fefefe', '#222222', '#fbe1e1']) await firePicker(module, value, 'input');
    await expect(barWarning(page)).toBeVisible();
    expect(await announced(), 'during the drag').toEqual([]);
    await firePicker(module, '#fbe1e1', 'change');
    await expect.poll(announced).toEqual([announcementOf(TEXT.moduleDarker)]);

    await page.getByRole('button', { name: 'Reset colors' }).tap();
    await expect
      .poll(announced)
      .toEqual([announcementOf(TEXT.moduleDarker), 'No readability risks now.']);
    await expect(barThumbnail(page)).toBeVisible();
    await expect(page.locator('[aria-live="assertive"], [role="alert"]')).toHaveCount(0);
    await expect(page.locator('[data-preview-bar] [aria-live]')).toHaveCount(0);
  });
});
