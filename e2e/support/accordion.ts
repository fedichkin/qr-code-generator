/// <reference lib="dom" />
import { expect, type Locator, type Page } from '@playwright/test';

/*
 * c3-redesign spec §1 «Акордеони», AC-03: the style settings live in the accordions «Colors» and
 * «Shapes», at most one open at a time. The v1 tests open the one they need first; on a page
 * without accordions (the v1 build) the step does nothing.
 */

export type AccordionName = 'Colors' | 'Shapes';

/** The header button of an accordion: its name starts with the title, the summary follows (AC-13). */
export function accordionHeader(page: Page, name: AccordionName): Locator {
  return page.getByRole('button', { name: new RegExp(`^${name}\\b`) });
}

async function isClosed(header: Locator): Promise<boolean> {
  if ((await header.count()) === 0) return false;
  return (await header.getAttribute('aria-expanded')) !== 'true';
}

/** Opens an accordion with a click, as a visitor does. Does nothing when it is already open. */
export async function openAccordion(page: Page, name: AccordionName): Promise<void> {
  const header = accordionHeader(page, name);
  if (!(await isClosed(header))) return;
  await header.click();
  await expect(header).toHaveAttribute('aria-expanded', 'true');
}

/**
 * Opens an accordion from the page itself: no pointer, no focus move, no scrolling and no Event
 * Timing entry, so a measurement in progress counts only the interactions it is about.
 */
export async function openAccordionInPage(page: Page, name: AccordionName): Promise<void> {
  const header = accordionHeader(page, name);
  if (!(await isClosed(header))) return;
  await header.evaluate((button) => (button as HTMLButtonElement).click());
  await expect(header).toHaveAttribute('aria-expanded', 'true');
}
