/// <reference lib="dom" />
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { TOO_LONG } from './support/content';

// spec §6 NFR «Доступність» + «Стабільність розкладки», AC-08, AC-11 (screens.md SCR-01).
const TOO_LONG_TEXT = 'Text is too long for a QR code. Shorten it to update the code.';

type State = 'current' | 'demo' | 'stale' | 'none';
const NAME: Record<State, string> = {
  current: 'QR code for your text',
  demo: 'Example QR code',
  stale: 'Outdated QR code',
  none: 'No QR code',
};

function field(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

/** Drives a freshly opened page into `state` and waits until the preview names it. */
async function reach(page: Page, state: State) {
  await page.goto('./');
  if (state === 'current') await field(page).fill('https://example.dev');
  if (state === 'stale') {
    await field(page).fill('https://example.dev');
    await field(page).fill(TOO_LONG);
  }
  if (state === 'none') await field(page).fill(TOO_LONG);
  await expect(page.getByRole('img', { name: NAME[state], exact: true })).toBeVisible();
}

/** Starts summing every layout shift — with or without recent input — from now on. */
async function startClsRecording(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as { __cls: number };
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as { value: number }[]) {
        w.__cls += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: false });
  });
}

async function cls(page: Page): Promise<number> {
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50))),
  );
  return page.evaluate(() => (window as unknown as { __cls: number }).__cls);
}

for (const state of ['current', 'demo', 'stale', 'none'] as const) {
  test(`axe finds no serious or critical violation in the ${state} state`, async ({ page }) => {
    await reach(page, state);

    const { violations } = await new AxeBuilder({ page }).analyze();

    const minor = violations.filter((v) => v.impact !== 'serious' && v.impact !== 'critical');
    if (minor.length > 0) {
      console.log(
        `axe (${state}) moderate/minor:`,
        minor.map((v) => `${v.id}: ${v.help}`),
      );
    }
    expect(
      violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.impact} ${v.id}: ${v.help}`),
    ).toEqual([]);
  });

  test(`AC-08: the ${state} state offers no action inside the preview and no file link on the page`, async ({
    page,
  }) => {
    await reach(page, state);

    const preview = page.getByRole('img', { name: NAME[state], exact: true });
    for (const role of ['button', 'link', 'menuitem'] as const) {
      await expect(preview.getByRole(role)).toHaveCount(0);
    }
    await expect(page.locator('[download], a[href]')).toHaveCount(0);
    // Only the download actions, the accordion headers (AC-13) and the color actions are buttons.
    await expect(page.getByRole('button')).toHaveText([
      'PNG',
      'SVG',
      /^Colors /,
      'Reset colors',
      'Swap colors',
      /^Shapes /,
    ]);
    for (const name of ['Download SVG', 'Download PNG']) {
      const button = page.getByRole('button', { name, exact: true });
      if (state === 'current') await expect(button).not.toHaveAttribute('aria-disabled');
      else await expect(button).toHaveAttribute('aria-disabled', 'true');
    }
  });

  test(`AC-11: the preview has a text name in the ${state} state and the slot is a polite live region`, async ({
    page,
  }) => {
    await reach(page, state);

    await expect(page.getByRole('img')).toHaveAccessibleName(NAME[state]);
    const slotId = await field(page).getAttribute('aria-describedby');
    await expect(page.locator(`[id="${slotId}"]`)).toHaveAttribute('aria-live', 'polite');
  });
}

test('AC-11: the explanation text stays put between keystrokes while the content stays too long', async ({
  page,
}) => {
  await reach(page, 'stale');
  const slot = page.locator(`[id="${await field(page).getAttribute('aria-describedby')}"]`);
  await expect(slot).toHaveText(TOO_LONG_TEXT);
  await slot.evaluate((element) => {
    const w = window as unknown as { __slotMutations: number };
    w.__slotMutations = 0;
    new MutationObserver((records) => (w.__slotMutations += records.length)).observe(element, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  });

  await field(page).press('End');
  await field(page).pressSequentially('bcd');

  expect(
    await page.evaluate(() => (window as unknown as { __slotMutations: number }).__slotMutations),
  ).toBe(0);
  await expect(slot).toHaveText(TOO_LONG_TEXT);
});

for (const [layout, viewport] of [
  ['phone', { width: 375, height: 667 }],
  ['desktop', { width: 1280, height: 800 }],
] as const) {
  test.describe(`${layout} layout (${viewport.width}×${viewport.height})`, () => {
    test.use({ viewport });

    test('CLS = 0 while typing 500 Latin characters that fit', async ({ page }) => {
      await page.goto('./');
      await startClsRecording(page);

      await field(page).pressSequentially('abcdefghij'.repeat(50));

      await expect(page.getByRole('img', { name: NAME.current })).toBeVisible();
      expect(await field(page).inputValue()).toHaveLength(500);
      expect(await cls(page)).toBe(0);
    });

    test('CLS = 0 when the too-long explanation appears and disappears', async ({ page }) => {
      await page.goto('./');
      await field(page).fill('https://example.dev');
      await startClsRecording(page);

      await field(page).fill(TOO_LONG);
      await expect(page.getByText(TOO_LONG_TEXT)).toBeVisible();
      await field(page).fill('https://example.dev');
      await expect(page.getByText(TOO_LONG_TEXT)).toHaveCount(0);
      await field(page).fill(TOO_LONG);
      await field(page).fill('');
      await expect(page.getByRole('img', { name: NAME.demo })).toBeVisible();

      expect(await cls(page)).toBe(0);
    });
  });
}
