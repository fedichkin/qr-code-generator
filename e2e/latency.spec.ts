/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { appendAsPaste, MAX_CONTENT_BYTES } from './support/content';
import { shapeRadio, type ShapeName } from './support/dot-shape';
import { chooseEyes } from './support/eyes';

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
 * apart so they never overlap. Entries arrive asynchronously, so before reading them we flush the
 * observer and wait for an idle period, keep only interactions that started inside the measured
 * window, and require entries for most keystrokes — otherwise a silent observer would make the
 * p95 a free 16 ms (review F7).
 *
 * dot-shape spec §6 «"Наживо" з неквадратною формою»: the typing budgets also hold with circle
 * dots, so the typing tests run once per shape (Square, Circle). eye-style T15: the Circle run also
 * has circle frames and pupils, the costliest eyes.
 *
 * These tests run in their own Playwright project with one worker, after the parallel suite, so
 * other workers do not eat into the budget (review F6).
 */

const BUDGET_MS = 100;
const KEYSTROKES = 50;
const MIN_REPORTED_MS = 16;
/** Share of keystrokes that must have an Event Timing entry for the p95 to count. */
const MIN_COVERAGE = 0.8;
const TOO_LONG_TEXT = 'Text is too long for a QR code. Shorten it to update the code.';

test.describe.configure({ mode: 'serial' });

test('latency budgets get no retries, even on CI — a retry would hide a budget overrun (review F18)', () => {
  expect(test.info().project.retries).toBe(0);
});

async function openThrottled(page: Page, shape: ShapeName = 'Square') {
  await page.goto('./');
  await openAccordion(page, 'Shapes');
  if (shape !== 'Square') {
    await shapeRadio(page, shape).click();
    await chooseEyes(page, 'Circle', 'Circle');
  }
  await expect(shapeRadio(page, shape)).toBeChecked();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.evaluate((threshold) => {
    const w = window as unknown as LatencyWindow;
    w.__entries = [];
    w.__observer = new PerformanceObserver((list) => {
      w.__entries.push(...(list.getEntries() as PerformanceEventTiming[]));
    });
    w.__observer.observe({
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

type LatencyWindow = { __entries: PerformanceEventTiming[]; __observer: PerformanceObserver };

/** Longest entry per interaction (one keystroke) that started at or after `since`. */
function readInteractions(page: Page, since: number): Promise<number[]> {
  return page.evaluate(async (start) => {
    const w = window as unknown as LatencyWindow;
    await new Promise<void>((resolve) => requestIdleCallback(() => resolve(), { timeout: 1000 }));
    w.__entries.push(...(w.__observer.takeRecords() as PerformanceEventTiming[]));
    const longest = new Map<number, number>();
    for (const entry of w.__entries) {
      if (!entry.interactionId || entry.startTime < start) continue;
      longest.set(
        entry.interactionId,
        Math.max(longest.get(entry.interactionId) ?? 0, entry.duration),
      );
    }
    return [...longest.values()];
  }, since);
}

/** p95 of «input event → next painted frame» over `keys`, plus how many keystrokes reported. */
async function measure(page: Page, keys: string[]) {
  const since = await page.evaluate(() => performance.now());
  for (const key of keys) {
    await page.keyboard.press(key);
    await nextFrame(page);
  }
  await nextFrame(page);
  const reported = await readInteractions(page, since);
  const durations = [
    ...reported,
    ...Array<number>(Math.max(0, keys.length - reported.length)).fill(MIN_REPORTED_MS),
  ].sort((a, b) => a - b);
  return { p95: durations[Math.ceil(0.95 * durations.length) - 1]!, reported: reported.length };
}

function expectWithinBudget(result: { p95: number; reported: number }, keystrokes: number) {
  expect(
    result.reported,
    'too few keystrokes reported an Event Timing entry',
  ).toBeGreaterThanOrEqual(Math.ceil(MIN_COVERAGE * keystrokes));
  expect(result.reported).toBeLessThanOrEqual(keystrokes);
  expect(result.p95).toBeLessThanOrEqual(BUDGET_MS);
}

const typing = (count: number) => Array.from({ length: count }, (_, i) => 'abcdefghij'[i % 10]!);

for (const shape of ['Square', 'Circle'] as const) {
  test(`p95 ≤ 100 ms for ≈ 20 characters (type/erase around a 20-character base): ${shape}`, async ({
    page,
  }) => {
    const field = await openThrottled(page, shape);
    await field.fill('https://example.dev/');
    await field.press('End');

    const keys = Array.from({ length: KEYSTROKES }, (_, i) => (i % 2 === 0 ? 'x' : 'Backspace'));
    const result = await measure(page, keys);

    console.log(
      `latency p95 ≈20 chars, ${shape}: ${result.p95.toFixed(1)} ms (${result.reported}/${KEYSTROKES} reported)`,
    );
    await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();
    expectWithinBudget(result, KEYSTROKES);
  });

  test(`p95 ≤ 100 ms for ≈ 500 characters: ${shape}`, async ({ page }) => {
    const field = await openThrottled(page, shape);
    await field.fill('w'.repeat(500 - KEYSTROKES));
    await field.press('End');

    const result = await measure(page, typing(KEYSTROKES));

    console.log(
      `latency p95 ≈500 chars, ${shape}: ${result.p95.toFixed(1)} ms (${result.reported}/${KEYSTROKES} reported)`,
    );
    await expect(field).toHaveValue(/^w{450}[a-j]{50}$/);
    await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();
    expectWithinBudget(result, KEYSTROKES);
  });

  test(`p95 ≤ 100 ms just below the capacity limit (typing up to 504 bytes): ${shape}`, async ({
    page,
  }) => {
    const field = await openThrottled(page, shape);
    await field.fill('w'.repeat(MAX_CONTENT_BYTES - KEYSTROKES));
    await field.press('End');

    const result = await measure(page, typing(KEYSTROKES));

    console.log(
      `latency p95 ${MAX_CONTENT_BYTES} bytes, ${shape}: ${result.p95.toFixed(1)} ms (${result.reported}/${KEYSTROKES} reported)`,
    );
    expect(await field.inputValue()).toHaveLength(MAX_CONTENT_BYTES);
    await expect(page.getByRole('img', { name: 'QR code for your text' })).toBeVisible();
    expectWithinBudget(result, KEYSTROKES);
  });
}

const MEGABYTE = 1024 * 1024;

test('a 1 MB paste shows the explanation within 1 s, untruncated, and the page stays responsive', async ({
  page,
}) => {
  const field = await openThrottled(page);

  const elapsed = await appendAsPaste(page, 'p'.repeat(MEGABYTE));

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

  const elapsed = await appendAsPaste(page, 'p'.repeat(MEGABYTE));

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
