/// <reference lib="dom" />
import { expect, type Locator, type Page } from '@playwright/test';

/*
 * The phone's preview bar (c3-redesign AC-05 … AC-08). It is hidden from screen readers, so tests
 * find it by its data attribute and its visible text, never by role.
 */

export const bar = (page: Page): Locator => page.locator('[data-preview-bar]');
export const barThumbnail = (page: Page): Locator => bar(page).locator('button:has(svg [fill])');
export const barPng = (page: Page): Locator => bar(page).locator('button', { hasText: /^PNG$/ });
/** The warning under the bar: a button too, the last one. */
export const barWarning = (page: Page): Locator =>
  bar(page).locator(':scope > div:last-child > button:only-child');

/** The preview square of the card, whatever its state. */
export const square = (page: Page): Locator => page.getByRole('img');

export async function expectBar(page: Page, state: 'shown' | 'hidden'): Promise<void> {
  await expect(bar(page)).toHaveAttribute('data-preview-bar', state);
}

/** Scrolls so that the preview square's bottom edge lies `y` px below the top of the screen. */
export async function scrollSquareBottomTo(page: Page, y: number): Promise<void> {
  await square(page).evaluate((img, to) => {
    window.scrollTo(0, Math.round(img.getBoundingClientRect().bottom + scrollY - to));
  }, y);
}

/** The visitor sees the live code: in the card, or — once that is gone — in the bar's thumbnail. */
export async function expectCodeInSight(page: Page, name: string): Promise<void> {
  const inCard = await square(page).evaluate((img) => ({
    svg: img.querySelector('svg')!.outerHTML,
    gone: img.getBoundingClientRect().bottom <= 0,
  }));
  if (!inCard.gone) return;
  await expectBar(page, 'shown');
  await expect(barThumbnail(page), `${name}: thumbnail`).toBeInViewport({ ratio: 1 });
  const thumbnail = await barThumbnail(page)
    .locator('svg')
    .evaluate((svg) => svg.outerHTML);
  expect(thumbnail, `${name}: the thumbnail is the previewed code`).toBe(inCard.svg);
}
