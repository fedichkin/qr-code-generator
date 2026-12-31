/// <reference lib="dom" />
import type { Locator, Page } from '@playwright/test';
import { openAccordion } from './accordion';

/*
 * readability-warning e2e helpers. The texts are written out here, not imported from `src`, so the
 * browser tests stay an independent reference (screens.md SCR-01, microcopy).
 */

export const TITLE = 'Some scanners may not read this code';
export const TEXT = {
  moduleDarker:
    'Modules and background are close in brightness. Darken the modules, lighten the background or reset colors.',
  moduleLighter:
    'Modules and background are close in brightness. Lighten the modules, darken the background or reset colors.',
  inversion:
    "Light modules on a dark background aren't read by every scanner. Swap colors or make the modules darker.",
  pupilDarker:
    'Pupils and background are close in brightness. Darken the pupils or choose Same as module color.',
  pupilLighter:
    'Pupils and background are close in brightness. Lighten the pupils or choose Same as module color.',
  mixedPupilLighter:
    'Pupils are lighter than the background, but modules are darker. Make both darker or both lighter.',
  mixedPupilDarker:
    'Pupils are darker than the background, but modules are lighter. Make both darker or both lighter.',
} as const;
export const NO_RISKS = 'No readability risks now.';

/** The full announcement for a set of reason texts, in banner order. */
export const announcementOf = (...texts: string[]) => `${TITLE}. ${texts.join(' ')}`;

export const SAME_COLORS = 'Module and background colors must be different.';
export const PUPIL_BACKGROUND = 'Pupil and background colors must be different.';
export const FORMAT = 'Enter 3 or 6 hex digits, with or without #, like #ff6633.';

export type ColorGroup = 'Module color' | 'Background color' | 'Pupil color';

export function warningRegion(page: Page): Locator {
  return page.getByRole('region', { name: TITLE });
}

export function warningItems(page: Page): Locator {
  return warningRegion(page).getByRole('listitem');
}

/** The feature's hidden polite live region (the download actions have their own, later on). */
export function announcer(page: Page): Locator {
  return page.locator('[class*="warning"] [aria-live="polite"][aria-atomic="true"]');
}

export function colorGroup(page: Page, name: ColorGroup): Locator {
  return page.getByRole('group', { name, exact: true });
}

export function hexField(page: Page, name: ColorGroup): Locator {
  return colorGroup(page, name).getByRole('textbox', { name: 'Hex code' });
}

/** The explanation slot under a hex field. */
export async function hexSlot(page: Page, name: ColorGroup): Promise<Locator> {
  return page.locator(`[id="${await hexField(page, name).getAttribute('aria-describedby')}"]`);
}

/** Types a hex code and finishes it with Enter (a finished change, step 4). */
export async function applyHex(page: Page, name: ColorGroup, value: string): Promise<void> {
  await openAccordion(page, 'Colors');
  await hexField(page, name).fill(value);
  await hexField(page, name).press('Enter');
}

export function picker(page: Page, name: ColorGroup): Locator {
  const label = {
    'Module color': 'module',
    'Background color': 'background',
    'Pupil color': 'pupil',
  }[name];
  return colorGroup(page, name).getByLabel(`Pick ${label} color`);
}

/**
 * Sets a native `<input type="color">` value and fires `input` (dragging), or finishes the pick the
 * way a browser does: `input` for the final value, then `change` in a later task, so the page
 * renders in between. The native setter makes React's value tracker see the change.
 */
export async function firePicker(
  locator: Locator,
  value: string,
  type: 'input' | 'change',
): Promise<void> {
  await locator.evaluate(
    async (element, [value, type]) => {
      const input = element as HTMLInputElement;
      const fire = (name: string) => input.dispatchEvent(new Event(name, { bubbles: true }));
      if (input.value !== value) {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(
          input,
          value,
        );
        fire('input');
      }
      if (type === 'change') {
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
        fire('change');
      }
    },
    [value, type] as const,
  );
}

type AnnouncerWindow = Window & { __announced: string[] };

/** Records every text written into the warning's live region from now on. */
export async function recordAnnouncements(page: Page): Promise<() => Promise<string[]>> {
  await announcer(page).evaluate((region) => {
    const w = window as unknown as AnnouncerWindow;
    w.__announced = [];
    new MutationObserver(() => w.__announced.push(region.textContent ?? '')).observe(region, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });
  return () => page.evaluate(() => (window as unknown as AnnouncerWindow).__announced);
}
