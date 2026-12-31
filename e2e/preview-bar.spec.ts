/// <reference lib="dom" />
import { expect, test, type Locator, type Page } from '@playwright/test';
import { accordionHeader, openAccordion } from './support/accordion';
import { download } from './support/download';
import { shapeRadio, showCurrent } from './support/dot-shape';
import { expectWhollyVisible, tapInPlace, tapsGiveNoFocus, tapsLeaveFocus } from './support/layout';
import {
  bar,
  barPng,
  barThumbnail,
  barWarning,
  expectBar,
  expectCodeInSight,
  scrollSquareBottomTo,
  square,
} from './support/preview-bar';
import {
  colorGroup,
  firePicker,
  hexField,
  picker,
  TEXT,
  warningItems,
  warningRegion,
} from './support/readability';

/*
 * c3-redesign spec §5 AC-05 … AC-08 (ADR-0001, ADR-0002, ADR-0005, ADR-0006): the preview bar of a
 * phone, in the browser. Its component tests cover the slots; here are the threshold, the way back
 * to the card, the same PNG and the scroll anchor.
 */

const CONTENT = 'https://example.com';
const card = (page: Page) => page.getByRole('region', { name: 'Preview' });
const contentField = (page: Page) => page.getByRole('textbox', { name: 'Text or link' });
const pngOfCard = (page: Page) => page.getByRole('button', { name: 'Download PNG', exact: true });

async function pick(page: Page, group: 'Module color' | 'Background color', value: string) {
  await firePicker(picker(page, group), value, 'change');
}

/** The two reasons of AC-06: inverted modules and a pupil too close to the background. */
async function twoReasons(page: Page) {
  await colorGroup(page, 'Pupil color')
    .getByRole('radio', { name: 'Burgundy #7a1f2b' })
    .evaluate((radio) => (radio as HTMLInputElement).click());
  await page.getByRole('button', { name: 'Swap colors' }).evaluate((b: HTMLElement) => b.click());
  await expect(warningItems(page)).toHaveText([TEXT.inversion, TEXT.pupilLighter]);
}

test.describe('phone 360×640', () => {
  test.use({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });

  test.beforeEach(async ({ page }) => {
    await page.goto('./');
    await showCurrent(page, CONTENT);
    await contentField(page).blur();
  });

  test('comes and goes as the bottom edge of the square crosses the top of the screen, moving nothing (AC-05)', async ({
    page,
  }) => {
    const places = () =>
      page.evaluate(() =>
        [...document.querySelectorAll('main button, main input, main [role="img"]')]
          .filter((el) => !el.closest('[data-preview-bar]') && el.getClientRects().length > 0)
          .map((el) => Math.round((el.getBoundingClientRect().top + scrollY) * 100) / 100),
      );
    const before = await places();
    await expectBar(page, 'hidden');
    await page.evaluate(() => {
      const w = window as unknown as { __cls: number };
      w.__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as { value: number }[]) {
          w.__cls += entry.value;
        }
      }).observe({ type: 'layout-shift', buffered: false });
    });

    await scrollSquareBottomTo(page, 2);
    await expectBar(page, 'hidden');
    await scrollSquareBottomTo(page, -2);
    await expectBar(page, 'shown');
    await expect(bar(page).getByText('Your code')).toBeInViewport();
    await expectCodeInSight(page, 'shown');
    expect(await places()).toEqual(before);

    await scrollSquareBottomTo(page, 2);
    await expectBar(page, 'hidden');
    await expect(bar(page).getByText('Your code')).toHaveCount(0);
    // Both ways are painted and reported before the sum is read (spec §6 «Стабільність розкладки»).
    await page.evaluate(
      () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50))),
    );
    expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBe(0);
  });

  test('a tap on a swatch redraws the thumbnail; a tap on the thumbnail leads back to the card (AC-05)', async ({
    page,
  }) => {
    for (const name of ['Plum #4b2a4f', 'Olive #4a5a1c']) {
      const swatch = colorGroup(page, 'Module color').getByRole('radio', { name });
      await scrollSquareBottomTo(page, -40);
      await tapInPlace(swatch, name);
      await expectCodeInSight(page, name);
    }

    await barThumbnail(page).tap();
    await expectBar(page, 'hidden');
    await expect(card(page)).toBeFocused();
    await expect(square(page)).toBeInViewport({ ratio: 1 });
    // The focus is on the card, not at the top of the page: Tab goes on from there.
    await page.keyboard.press('Tab');
    await expect(pngOfCard(page)).toBeFocused();
  });

  test('shows the first reason and «+1», and leads back to all of them (AC-06)', async ({
    page,
  }) => {
    await twoReasons(page);
    await scrollSquareBottomTo(page, -200);
    await expectBar(page, 'shown');
    await expect(barWarning(page)).toContainText("Light modules on a dark background aren't read");
    await expect(barWarning(page)).toContainText('+1');
    const [barBox, warningBox] = await Promise.all([
      barThumbnail(page).boundingBox(),
      barWarning(page).boundingBox(),
    ]);
    expect(warningBox!.y).toBeGreaterThan(barBox!.y + barBox!.height);

    await barWarning(page).tap();
    await expectBar(page, 'hidden');
    await expect(card(page)).toBeFocused();
    await expect(warningRegion(page)).toBeInViewport({ ratio: 1 });
  });

  test('with four reasons the card is taller than the screen: its lower edge shows them all (AC-06)', async ({
    page,
  }) => {
    await pick(page, 'Background color', '#777777');
    await pick(page, 'Module color', '#999999');
    await firePicker(picker(page, 'Pupil color'), '#555555', 'change');
    await expect(warningItems(page)).toHaveCount(4);
    await scrollSquareBottomTo(page, -300);
    await expect(barWarning(page)).toContainText('+3');

    await barWarning(page).tap();
    await expectBar(page, 'hidden');
    await expect(warningRegion(page)).toBeInViewport({ ratio: 1 });
    await expect(card(page)).toBeFocused();
  });

  test('two reasons, then one, then none: «+1», the full text, no warning; the bar stays (AC-06)', async ({
    page,
  }) => {
    await twoReasons(page);
    await scrollSquareBottomTo(page, -300);
    await expect(barWarning(page)).toContainText('+1');
    const click = (locator: ReturnType<Page['getByRole']>) =>
      locator.evaluate((el) => (el as HTMLElement).click());

    await click(colorGroup(page, 'Pupil color').getByRole('radio', { name: /^Same as module/ }));
    await expect(barWarning(page)).toHaveText(TEXT.inversion);
    await click(page.getByRole('button', { name: 'Reset colors' }));
    await expect(bar(page)).not.toContainText(/scanner|readability/i);
    await expectBar(page, 'shown');
  });

  test('its PNG is the card’s PNG, and the result stands under it (AC-07)', async ({ page }) => {
    const fromCard = await download(page, 'PNG');
    await scrollSquareBottomTo(page, -100);
    await expectBar(page, 'shown');

    const event = page.waitForEvent('download');
    await barPng(page).tap();
    const file = await event;
    expect(file.suggestedFilename()).toBe('qr-code.png');
    const { readFile } = await import('node:fs/promises');
    expect((await readFile(await file.path())).equals(fromCard.bytes)).toBe(true);
    await expect(bar(page).getByText('PNG download started.')).toBeInViewport();
  });

  test('for the example code its PNG is unavailable with the card’s reason (AC-07)', async ({
    page,
  }) => {
    await contentField(page).fill('');
    await scrollSquareBottomTo(page, -100);
    await expect(barPng(page)).toHaveAttribute('aria-disabled', 'true');
    await expect(bar(page).getByText('Type some text first to download your code.')).toBeVisible();
    let files = 0;
    page.on('download', () => files++);
    await barPng(page).tap({ force: true });
    await page.waitForTimeout(300);
    expect(files).toBe(0);
  });

  test('neither the bar nor its warning is there while a hex field has focus (AC-08)', async ({
    page,
  }) => {
    await twoReasons(page);
    await scrollSquareBottomTo(page, -300);
    await expect(barWarning(page)).toBeVisible();

    await hexField(page, 'Background color').focus();
    await expect(barThumbnail(page)).toBeHidden();
    await expect(barWarning(page)).toBeHidden();
    await expect(warningItems(page)).toHaveCount(2);
    await hexField(page, 'Background color').blur();
    await expect(barWarning(page)).toBeVisible();
  });

  /** Puts the control at `y`, with focus in the field, and taps it there without any scrolling. */
  async function tapAt(page: Page, control: Locator, y: number) {
    await hexField(page, 'Background color').focus();
    await control.evaluate(
      (el, to) => scrollBy({ top: el.getBoundingClientRect().top - to, behavior: 'instant' }),
      y,
    );
    await expectBar(page, 'shown');
    await expect(barThumbnail(page)).toBeHidden();
    const box = (await control.boundingBox())!;
    await page.touchscreen.tap(box.x + Math.min(60, box.width / 2), box.y + box.height / 2);
  }

  /** The control just tapped has focus, has not moved and is not covered, long after the tap. */
  async function expectStillUncovered(page: Page, control: Locator, tappedAt?: number) {
    const top = () => control.evaluate((el) => el.getBoundingClientRect().top);
    const before = tappedAt ?? (await top());
    await page.waitForTimeout(600);
    await expect(control).toBeFocused();
    await expectWhollyVisible(control, 'the tapped control');
    expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
  }

  /** … and the bar comes back with the visitor's next scroll (AC-05, owner's decision on H2). */
  async function expectUncoveredUntilScroll(page: Page, control: Locator, tappedAt?: number) {
    await expectStillUncovered(page, control, tappedAt);
    await expect(barThumbnail(page)).toBeHidden();
    // Up: a page that a closed panel made shorter is at its end.
    await page.mouse.wheel(0, -60);
    await expect(barThumbnail(page)).toBeVisible();
  }

  test('a swatch where the warning is about to come back takes the tap (AC-08, review G4)', async ({
    page,
  }) => {
    await pick(page, 'Module color', '#dddddd');
    await scrollSquareBottomTo(page, -300);
    await expectBar(page, 'shown');
    const warning = (await barWarning(page).boundingBox())!;
    const swatch = colorGroup(page, 'Background color').getByRole('radio', { name: /^Peach/ });
    await tapAt(page, swatch, 120);
    const middle = await swatch.evaluate((el) => el.getBoundingClientRect().top + 22);
    expect(middle, 'the warning would cover the swatch').toBeGreaterThan(warning.y);
    expect(middle, 'the warning would cover the swatch').toBeLessThan(warning.y + warning.height);
    await expect(swatch).toBeChecked();
    await expectUncoveredUntilScroll(page, swatch);
  });

  test('a swatch whose tap brings the warning up stays where it was tapped (AC-08, review I5)', async ({
    page,
  }) => {
    await pick(page, 'Background color', '#7f7f7f');
    await expect(warningItems(page)).toHaveCount(0);
    const swatch = colorGroup(page, 'Module color').getByRole('radio', { name: /^Olive/ });
    await tapAt(page, swatch, 60);
    await expect(swatch).toBeChecked();
    await expect(warningItems(page)).toHaveCount(1);
    await expectUncoveredUntilScroll(page, swatch, 60);
  });

  test('a header where the bar is about to come back takes the tap (AC-08, review G4)', async ({
    page,
  }) => {
    const header = accordionHeader(page, 'Colors');
    await tapAt(page, header, 10);
    await expect(header).toHaveAttribute('aria-expanded', 'false');
    await expectUncoveredUntilScroll(page, header);
  });

  for (const y of [15, 50]) {
    test(`a swatch tapped at ${y}px stays uncovered without focus, as in Safari (AC-08, review I2)`, async ({
      page,
    }) => {
      await tapsGiveNoFocus(page);
      const swatch = colorGroup(page, 'Module color').getByRole('radio', { name: /^Plum/ });
      await tapAt(page, swatch, y);
      await expect(swatch).toBeChecked();
      await page.waitForTimeout(600);
      await expect(page.locator(':focus')).toHaveCount(0);
      await expectWhollyVisible(swatch, 'the tapped swatch');
      await page.mouse.wheel(0, -60);
      await expect(barThumbnail(page)).toBeVisible();
    });
  }

  for (const draft of [null, '#333333']) {
    test(`a header tapped ${draft ? `after typing ${draft}` : 'from a hex field'} stays uncovered when the field keeps focus (AC-08, review J1)`, async ({
      page,
    }) => {
      await tapsLeaveFocus(page);
      const header = accordionHeader(page, 'Colors');
      if (draft) await hexField(page, 'Background color').fill(draft);
      await tapAt(page, header, draft ? 110 : 10);
      await expect(header).toHaveAttribute('aria-expanded', 'false');
      await page.waitForTimeout(600);
      await expectWhollyVisible(header, 'the tapped header');
      await expect(barThumbnail(page)).toBeHidden();
      await page.mouse.wheel(0, -60);
      await expect(barThumbnail(page)).toBeVisible();
    });
  }

  test('the bar comes back once focus leaves a control it would cover (AC-08, review H2)', async ({
    page,
  }) => {
    const header = accordionHeader(page, 'Colors');
    await tapAt(page, header, 10);
    await expectStillUncovered(page, header);
    await header.blur();
    await expect(barThumbnail(page)).toBeVisible();
  });

  test('the bar comes back at once over a control below it (AC-05, review H2)', async ({
    page,
  }) => {
    const header = accordionHeader(page, 'Colors');
    await tapAt(page, header, 200);
    await expect(header).toBeFocused();
    await expect(barThumbnail(page)).toBeVisible();
  });

  test('is hidden from screen readers and from the keyboard (AC-13)', async ({ page }) => {
    await twoReasons(page);
    const roles = async () => ({
      buttons: await page.getByRole('button').count(),
      images: await page.getByRole('img').count(),
    });
    const before = await roles();
    await scrollSquareBottomTo(page, -300);
    await expectBar(page, 'shown');
    expect(await roles()).toEqual(before);
    await expect(bar(page)).toHaveAttribute('aria-hidden', 'true');
    await expect(bar(page).locator('button:not([tabindex="-1"])')).toHaveCount(0);
    await expect(bar(page).locator('[aria-live], [role]')).toHaveCount(0);
  });

  test('a warning that appears while the actions are on screen moves neither code nor actions (ADR-0002)', async ({
    page,
  }) => {
    await scrollSquareBottomTo(page, 20);
    const top = () => pngOfCard(page).evaluate((b) => b.getBoundingClientRect().top);
    const before = await top();
    await twoReasons(page);
    expect(await top()).toBe(before);
  });

  test('a shape chosen in «Shapes» stays under the finger with a warning on (AC-06)', async ({
    page,
  }) => {
    await twoReasons(page);
    await openAccordion(page, 'Shapes');
    await tapInPlace(shapeRadio(page, 'Circle'), 'Circle');
    await expectCodeInSight(page, 'Circle');
  });
});

for (const viewport of [
  { width: 640, height: 360 },
  { width: 320, height: 568 },
]) {
  test(`a tap on the warning shows it from its first line on a low screen, ${viewport.width}×${viewport.height} (AC-06)`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await showCurrent(page, CONTENT);
    await pick(page, 'Module color', '#999999');
    await pick(page, 'Background color', '#808080');
    await firePicker(picker(page, 'Pupil color'), '#707070', 'change');
    await expect(warningItems(page)).toHaveCount(4);
    await contentField(page).blur();
    await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
    await expectBar(page, 'shown');
    await barWarning(page).click();
    await expect(card(page)).toBeFocused();
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 50))));
    const { panel, covered } = await page.evaluate(() => {
      const root = document.querySelector<HTMLElement>('[data-preview-bar]')!;
      const shown = root.dataset.previewBar === 'shown';
      return {
        panel: document.querySelector('[aria-label="Preview"] section')!.getBoundingClientRect()
          .top,
        covered: shown
          ? Math.max(...[...root.children].map((part) => part.getBoundingClientRect().bottom))
          : 0,
      };
    });
    expect(panel).toBeGreaterThanOrEqual(covered);
    expect(panel).toBeLessThan(viewport.height / 2);
  });
}

test.describe('without a smooth scroll for those who ask for less motion', () => {
  test.use({
    viewport: { width: 360, height: 640 },
    hasTouch: true,
    isMobile: true,
  });

  test('the way back to the card is a jump (AC-05)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./');
    await showCurrent(page, CONTENT);
    await contentField(page).blur();
    await scrollSquareBottomTo(page, -300);
    await expectBar(page, 'shown');
    const top = await barThumbnail(page).evaluate((button) => {
      (button as HTMLButtonElement).click();
      return document.querySelector('[aria-label="Preview"]')!.getBoundingClientRect().top;
    });
    expect(Math.abs(top)).toBeLessThanOrEqual(1);
  });
});

test('there is no bar on a desktop (AC-01)', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 400 });
  await page.goto('./');
  await showCurrent(page, CONTENT);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(bar(page)).toBeHidden();
});
