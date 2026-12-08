/// <reference lib="dom" />
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { TOO_LONG } from './support/content';
import { statusLine } from './support/download';

/*
 * spec §5 AC-04, AC-08 + §6 «Доступність» and «Стабільність розкладки» for the download actions
 * (screens.md SCR-01): axe in every state, unavailable actions visible and described, CLS = 0.
 */

type Held = { release: () => void; fail: () => void };
type TestWindow = Window & { __held: Held[]; __cls: number };

const REASON = {
  demo: 'Type some text first to download your code.',
  stale: 'Shorten the text to download your code.',
  none: 'Shorten the text to download your code.',
} as const;

function field(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

function button(page: Page, format: 'SVG' | 'PNG') {
  return page.getByRole('button', { name: `Download ${format}`, exact: true });
}

/** Every `toBlob` waits until the test releases it — for real, or as a failure (null blob). */
async function holdPng(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as TestWindow;
    w.__held = [];
    const toBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function (callback, ...rest) {
      w.__held.push({
        release: () => toBlob.call(this, callback, ...rest),
        fail: () => callback(null),
      });
    };
  });
}

async function settlePng(page: Page, how: keyof Held) {
  await expect
    .poll(() => page.evaluate(() => (window as unknown as TestWindow).__held.length))
    .toBe(1);
  await page.evaluate((key) => (window as unknown as TestWindow).__held.shift()![key](), how);
}

async function startPng(page: Page) {
  await button(page, 'PNG').click();
  await expect(button(page, 'PNG')).toHaveAttribute('aria-disabled', 'true');
}

const STATES = ['demo', 'current', 'stale', 'none', 'preparing', 'success', 'error'] as const;
type State = (typeof STATES)[number];

async function reach(page: Page, state: State) {
  await holdPng(page);
  await page.goto('./');
  if (state === 'demo') return;
  if (state === 'none') return field(page).fill(TOO_LONG);
  await field(page).fill('https://example.dev');
  if (state === 'stale') return field(page).fill(TOO_LONG);
  if (state === 'current') return;
  await startPng(page);
  if (state === 'success') {
    const file = page.waitForEvent('download');
    await settlePng(page, 'release');
    await file;
    await expect(await statusLine(page)).toHaveText('PNG download started.');
  }
  if (state === 'error') {
    await settlePng(page, 'fail');
    await expect(await statusLine(page)).toHaveText(
      "Couldn't create the PNG. Try again or download the SVG.",
    );
  }
}

for (const state of STATES) {
  test(`axe: 0 serious/critical in ${state}`, async ({ page }) => {
    await reach(page, state);

    const { violations } = await new AxeBuilder({ page }).analyze();

    expect(
      violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map((v) => `${v.impact} ${v.id}: ${v.help}`),
    ).toEqual([]);
  });
}

for (const state of ['demo', 'stale', 'none'] as const) {
  test(`AC-04: actions stay visible, aria-disabled and described in ${state}`, async ({ page }) => {
    await reach(page, state);

    for (const format of ['SVG', 'PNG'] as const) {
      await expect(button(page, format)).toBeVisible();
      await expect(button(page, format)).toHaveAttribute('aria-disabled', 'true');
      await expect(button(page, format)).not.toHaveAttribute('disabled');
      await expect(button(page, format)).toHaveAccessibleDescription(REASON[state]);
    }
  });
}

async function startClsRecording(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as TestWindow;
    w.__cls = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as { value: number }[])
        w.__cls += entry.value;
    }).observe({ type: 'layout-shift', buffered: false });
  });
}

async function cls(page: Page): Promise<number> {
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50))),
  );
  return page.evaluate(() => (window as unknown as TestWindow).__cls);
}

for (const [layout, viewport] of [
  ['phone', { width: 375, height: 667 }],
  ['desktop', { width: 1280, height: 800 }],
] as const) {
  test.describe(`${layout} layout (${viewport.width}×${viewport.height})`, () => {
    test.use({ viewport });

    test('CLS = 0 while the actions change state', async ({ page }) => {
      await reach(page, 'demo');
      // Page coordinates: on a phone the page is taller than the viewport since qr-colors, and a
      // click may scroll it — a scroll is not a layout shift.
      const boxes = async () => {
        const scrollY = await page.evaluate(() => window.scrollY);
        const boxesInViewport = [
          await button(page, 'SVG').boundingBox(),
          await button(page, 'PNG').boundingBox(),
          await (await statusLine(page)).boundingBox(),
        ];
        return JSON.stringify(boxesInViewport.map((box) => box && { ...box, y: box.y + scrollY }));
      };
      const initial = await boxes();
      await startClsRecording(page);
      const check = async (step: string) => expect(await boxes(), step).toBe(initial);

      await field(page).fill('https://example.dev');
      await check('current');
      await field(page).fill(TOO_LONG);
      await expect(await statusLine(page)).toHaveText(REASON.stale);
      await check('stale');
      await field(page).fill('https://example.dev');
      await check('current again');
      await startPng(page);
      await check('preparing');
      const file = page.waitForEvent('download');
      await settlePng(page, 'release');
      await file;
      await expect(await statusLine(page)).toHaveText('PNG download started.');
      await check('success');
      await startPng(page);
      await settlePng(page, 'fail');
      await expect(await statusLine(page)).not.toHaveText('');
      await check('error');

      expect(await cls(page)).toBe(0);
    });
  });
}
