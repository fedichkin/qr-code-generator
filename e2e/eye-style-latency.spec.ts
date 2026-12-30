/// <reference lib="dom" />
import { expect, test, type Locator, type Page } from '@playwright/test';
import { openAccordionInPage } from './support/accordion';
import { MAX_CONTENT_BYTES } from './support/content';
import { previewMarkup } from './support/download';
import { frameRadio, pupilGroup, pupilRadio, samePupilAsModule } from './support/eyes';

/*
 * eye-style spec §6 «Час від вибору форми рамки, зіниці чи кольору зіниці до оновленого прев'ю,
 * p95» (sad §10 QG-2): ≤ 100 ms from choosing a frame shape, a pupil shape or a pupil colour to the
 * updated preview with the longest content (504 bytes) at 4× CPU slowdown, 20 choices; no
 * main-thread long task over 100 ms. Method as in dot-shape-latency.spec.ts (Event Timing API).
 */

const BUDGET_MS = 100;
const MIN_REPORTED_MS = 16;
const MIN_COVERAGE = 0.8;
const CHOICES = 20;

test.describe.configure({ mode: 'serial' });

test('eye latency budgets get no retries — a retry would hide a budget overrun', () => {
  expect(test.info().project.retries).toBe(0);
});

type LatencyWindow = {
  __entries: PerformanceEventTiming[];
  __observer: PerformanceObserver;
  __longTasks: number[];
};

async function openThrottled(page: Page) {
  await page.goto('./');
  const content = 'w'.repeat(MAX_CONTENT_BYTES);
  await page.getByRole('textbox', { name: 'Text or link' }).fill(content);
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.evaluate((threshold) => {
    const w = window as unknown as LatencyWindow;
    w.__entries = [];
    w.__longTasks = [];
    w.__observer = new PerformanceObserver((list) => {
      w.__entries.push(...(list.getEntries() as PerformanceEventTiming[]));
    });
    w.__observer.observe({
      type: 'event',
      durationThreshold: threshold,
      buffered: false,
    } as PerformanceObserverInit);
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) w.__longTasks.push(entry.duration);
    }).observe({ type: 'longtask', buffered: false });
  }, MIN_REPORTED_MS);
}

const nextFrame = (page: Page) =>
  page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve))),
  );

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

function p95(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(0.95 * sorted.length) - 1]!;
}

/** Each step changes something: frame, pupil shape, pupil colour in turn, never the same twice. */
function choices(page: Page): Locator[] {
  const frames = (['Rounded', 'Circle', 'Square'] as const).map((name) => frameRadio(page, name));
  const pupils = (['Circle', 'Rounded', 'Square'] as const).map((name) => pupilRadio(page, name));
  const colours = [
    pupilGroup(page).getByRole('radio', { name: 'Rust #9a3b12', exact: true }),
    pupilGroup(page).getByRole('radio', { name: 'Plum #4b2a4f', exact: true }),
    samePupilAsModule(page),
  ];
  return Array.from({ length: CHOICES }, (_, i) => {
    const round = Math.floor(i / 3);
    return [frames, pupils, colours][i % 3]![round % 3]!;
  });
}

test('p95 ≤ 100 ms from choosing a frame shape, a pupil shape or a pupil colour to the updated preview, 504 bytes, 4× CPU, no long task > 100 ms', async ({
  page,
}) => {
  await openThrottled(page);
  const since = await page.evaluate(() => performance.now());
  const steps = choices(page);

  for (const [i, step] of steps.entries()) {
    // Every third choice is a colour; the switch between accordions is not one of the measured ones.
    await openAccordionInPage(page, i % 3 === 2 ? 'Colors' : 'Shapes');
    await step.click();
    await nextFrame(page);
  }
  await nextFrame(page);

  const reported = await readInteractions(page, since);
  const durations = [
    ...reported,
    ...Array<number>(Math.max(0, CHOICES - reported.length)).fill(MIN_REPORTED_MS),
  ];
  const longTasks = await page.evaluate(() => (window as unknown as LatencyWindow).__longTasks);
  console.log(
    `eye latency p95: ${p95(durations).toFixed(1)} ms (${reported.length}/${CHOICES} reported), long tasks [${longTasks.map((d) => d.toFixed(0)).join(', ')}] ms`,
  );

  await expect(steps.at(-1)!).toBeChecked();
  expect(await previewMarkup(page)).toMatch(/a3\.5 3\.5|a1\.75 1\.75|h7v7/);
  expect(reported.length, 'too few choices reported an Event Timing entry').toBeGreaterThanOrEqual(
    Math.ceil(MIN_COVERAGE * CHOICES),
  );
  expect(reported.length).toBeLessThanOrEqual(CHOICES);
  expect(p95(durations)).toBeLessThanOrEqual(BUDGET_MS);
  expect(longTasks.filter((d) => d > BUDGET_MS)).toEqual([]);
});
