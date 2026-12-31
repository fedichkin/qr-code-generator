/// <reference lib="dom" />
import { expect, type Locator, type Page } from '@playwright/test';

/*
 * c3-redesign: layout checks shared by the phone tests. A radio is measured by its visible card
 * (its `label`, around it or beside it), any other control by itself.
 */

/** Sub-pixel rounding: scroll offsets are whole pixels, layout is not. */
const SUBPIXEL = 1;

/** Where the control's visible box is, and whether anything lies over it. */
async function look(control: Locator) {
  return control.evaluate((element) => {
    const label =
      element.matches('[type="radio"]') &&
      (element.closest('label') ??
        element.parentElement!.querySelector(`label[for="${element.id}"]`));
    const card = label || element;
    const r = card.getBoundingClientRect();
    const inset = Math.min(r.width, r.height) / 4;
    const covered = [
      [r.x + r.width / 2, r.y + r.height / 2],
      [r.x + r.width / 2, r.y + 2],
      [r.x + r.width / 2, r.bottom - 2],
      [r.x + inset, r.y + inset],
      [r.right - inset, r.bottom - inset],
    ].some(([x, y]) => {
      const hit = document.elementFromPoint(x!, y!);
      // A radio lies over its own label; an ancestor shows through at a rounded corner.
      return !hit || !(card.contains(hit) || element.contains(hit) || hit.contains(card));
    });
    const { clientHeight, clientWidth } = document.documentElement;
    return {
      x: r.x,
      y: r.y,
      below: r.bottom - clientHeight,
      beyond: r.right - clientWidth,
      covered,
    };
  });
}

/** The control is whole on screen and nothing lies over it: hit-tests near its edges and centre. */
export async function expectWhollyVisible(control: Locator, name: string) {
  const seen = await look(control);
  expect(seen.y, `${name}: top`).toBeGreaterThanOrEqual(-SUBPIXEL);
  expect(seen.x, `${name}: left`).toBeGreaterThanOrEqual(-SUBPIXEL);
  expect(seen.below, `${name}: bottom`).toBeLessThanOrEqual(SUBPIXEL);
  expect(seen.beyond, `${name}: right`).toBeLessThanOrEqual(SUBPIXEL);
  expect(seen.covered, `${name} at y ${seen.y}: covered`).toBe(false);
}

/**
 * As in Safari, where a tap on a button or a radio gives it no focus, but still takes the focus of a
 * text field (c3-redesign review I2). Only a stand-in: the real browser is checked by hand.
 */
export async function tapsGiveNoFocus(page: Page) {
  await page.evaluate(() =>
    addEventListener(
      'mousedown',
      (event) => {
        event.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur();
      },
      true,
    ),
  );
}

/**
 * The other thing Safari may do: the tap gives no focus and leaves it in the text field (review J1).
 * A stand-in as well.
 */
export async function tapsLeaveFocus(page: Page) {
  await page.evaluate(() => addEventListener('mousedown', (event) => event.preventDefault(), true));
}

/**
 * Taps a control below the preview card: whatever the change does to the card above, the control
 * stays under the finger (c3-redesign ADR-0002) and wholly visible.
 */
export async function tapInPlace(control: Locator, name: string) {
  await control.scrollIntoViewIfNeeded();
  const before = await look(control);
  await control.tap();
  await control.evaluate(() => new Promise((resolve) => requestAnimationFrame(resolve)));
  const after = await look(control);
  expect(Math.abs(after.y - before.y), `${name}: moved down or up`).toBeLessThanOrEqual(SUBPIXEL);
  expect(Math.abs(after.x - before.x), `${name}: moved aside`).toBeLessThanOrEqual(SUBPIXEL);
  await expectWhollyVisible(control, name);
}
