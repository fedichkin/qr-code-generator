/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';

/*
 * spec §6 NFR «Затримка»: p95 ≤ 100 ms from an input event to the next painted frame with the new
 * preview state, at 4× CPU slowdown, 50 keystrokes per content size; spec §6.1: a ≥ 1 MB paste
 * shows the too-long explanation within 1 s.
 *
 * Method — Event Timing API. A PerformanceEventTiming entry's `duration` runs from the event's
 * `timeStamp` to the next paint after its handlers ran, i.e. exactly «input event → next painted
 * frame». We take the longest entry per `interactionId` (keydown → input → keyup of one keystroke).
 * The browser only reports entries ≥ 16 ms (the minimum `durationThreshold`); a keystroke with no
 * entry therefore counts as 16 ms, which can only overstate the p95. Keystrokes are sent one frame
 * apart so they never overlap.
 */

const MAX_CONTENT_BYTES = 504; // ADR-0009
const BUDGET_MS = 100;
const KEYSTROKES = 50;
const MIN_REPORTED_MS = 16;
const TOO_LONG_TEXT = 'Text is too long for a QR code. Shorten it to update the code.';

test.describe.configure({ mode: 'serial' });

async function openThrottled(page: Page) {
  await page.goto('./');
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.evaluate((threshold) => {
    const w = window as unknown as { __latency: Map<number, number> };
    w.__latency = new Map();
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as PerformanceEventTiming[]) {
        if (!entry.interactionId) continue;
        const previous = w.__latency.get(entry.interactionId) ?? 0;
        w.__latency.set(entry.interactionId, Math.max(previous, entry.duration));
      }
    }).observe({
      type: 'event',
      durationThreshold: threshold,
      buffered: false,
    } as PerformanceObserverInit);
  }, MIN_REPORTED_MS);
  return page.getByRole('textbox', { name: 'Text or link' });
}

const nextFrame = (page: Page) =>
  page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve))),
  );

async function measure(page: Page, keys: string[]): Promise<number> {
  await page.evaluate(() =>
    (window as unknown as { __latency: Map<number, number> }).__latency.clear(),
  );
  for (const key of keys) {
    await page.keyboard.press(key);
    await nextFrame(page);
  }
  await nextFrame(page);
  const reported = await page.evaluate(() => [
    ...(window as unknown as { __latency: Map<number, number> }).__latency.values(),
  ]);
  const durations = [
    ...reported,
    ...Array<number>(Math.max(0, keys.length - reported.length)).fill(MIN_REPORTED_MS),
  ].sort((a, b) => a - b);
  return durations[Math.ceil(0.95 * durations.length) - 1]!;
}

const typing = (count: number) => Array.from({ length: count }, (_, i) => 'abcdefghij'[i % 10]!);

test('p95 ≤ 100 ms for ≈ 20 characters (type/erase around a 20-character base)', async ({
  page,
}) => {
  const field = await openThrottled(page);
  await field.fill('https://example.dev/');
  await field.press('End');

  const keys = Array.from({ length: KEYSTROKES }, (_, i) => (i % 2 === 0 ? 'x' : 'Backspace'));
  const p95 = await measure(page, keys);

  console.log(`latency p95 ≈20 chars: ${p95.toFixed(1)} ms`);
  await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();
  expect(p95).toBeLessThanOrEqual(BUDGET_MS);
});

test('p95 ≤ 100 ms for ≈ 500 characters', async ({ page }) => {
  const field = await openThrottled(page);
  await field.fill('w'.repeat(500 - KEYSTROKES));
  await field.press('End');

  const p95 = await measure(page, typing(KEYSTROKES));

  console.log(`latency p95 ≈500 chars: ${p95.toFixed(1)} ms`);
  await expect(field).toHaveValue(/^w{450}[a-j]{50}$/);
  await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();
  expect(p95).toBeLessThanOrEqual(BUDGET_MS);
});

test('p95 ≤ 100 ms just below the capacity limit (typing up to 504 bytes)', async ({ page }) => {
  const field = await openThrottled(page);
  await field.fill('w'.repeat(MAX_CONTENT_BYTES - KEYSTROKES));
  await field.press('End');

  const p95 = await measure(page, typing(KEYSTROKES));

  console.log(`latency p95 ${MAX_CONTENT_BYTES} bytes: ${p95.toFixed(1)} ms`);
  expect(await field.inputValue()).toHaveLength(MAX_CONTENT_BYTES);
  await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();
  expect(p95).toBeLessThanOrEqual(BUDGET_MS);
});

/**
 * Append `length` characters the way a paste does (native setter + input event) and time it to
 * the next painted frame.
 */
function pasteTimed(page: Page, length: number): Promise<number> {
  return page.evaluate(async (count) => {
    const textarea = document.querySelector('textarea')!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!;
    const start = performance.now();
    setValue.call(textarea, textarea.value + 'p'.repeat(count));
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
    return performance.now() - start;
  }, length);
}

const MEGABYTE = 1024 * 1024;

test('a 1 MB paste shows the explanation within 1 s, untruncated, and the page stays responsive', async ({
  page,
}) => {
  const field = await openThrottled(page);

  const elapsed = await pasteTimed(page, MEGABYTE);

  console.log(`1 MB paste → explanation: ${elapsed.toFixed(1)} ms`);
  expect(elapsed).toBeLessThanOrEqual(1000);
  await expect(page.getByText(TOO_LONG_TEXT)).toBeVisible();
  await expect(page.getByRole('img', { name: 'No QR code' })).toBeVisible();
  expect(await field.inputValue()).toHaveLength(MEGABYTE);

  await field.press('End');
  await field.press('q');
  expect(await field.inputValue()).toHaveLength(MEGABYTE + 1);
});

test('a 1 MB paste after a current code shows the outdated code within 1 s, untruncated', async ({
  page,
}) => {
  const field = await openThrottled(page);
  const link = 'https://example.dev/portfolio';
  await field.fill(link);
  const current = page.getByRole('img', { name: 'QR code for your text', exact: true });
  const lastCode = await current.locator('svg').evaluate((svg) => svg.outerHTML);

  const elapsed = await pasteTimed(page, MEGABYTE);

  console.log(`current → 1 MB paste → outdated: ${elapsed.toFixed(1)} ms`);
  expect(elapsed).toBeLessThanOrEqual(1000);
  const outdated = page.getByRole('img', { name: 'Outdated QR code', exact: true });
  await expect(outdated).toBeVisible();
  expect(await outdated.locator('svg').evaluate((svg) => svg.outerHTML)).toBe(lastCode);
  await expect(page.getByText(TOO_LONG_TEXT)).toBeVisible();
  const value = await field.inputValue();
  expect(value).toHaveLength(link.length + MEGABYTE);
  expect(value.startsWith(link)).toBe(true);
});
