/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { MAX_CONTENT_BYTES } from './support/content';
import { shapeRadio, type ShapeName } from './support/dot-shape';
import { chooseEyes } from './support/eyes';

/*
 * dot-shape spec §6 «Час від вибору форми крапок до оновленого прев'ю, p95» (sad §10 QG-2, R3):
 * ≤ 100 ms from choosing a shape to the updated preview with the longest content (504 bytes) at
 * 4× CPU slowdown, 20 choices; no main-thread long task over 100 ms.
 *
 * Method — Event Timing API, as in latency.spec.ts: the longest entry per `interactionId` runs from
 * the click to the next paint after its handlers; a missing entry counts as the 16 ms minimum, and
 * most choices must report one. Each choice is a different shape than the one before.
 */

const BUDGET_MS = 100;
const MIN_REPORTED_MS = 16;
const MIN_COVERAGE = 0.8;
const CHOICES = 20;
const CYCLE: readonly ShapeName[] = ['Rounded', 'Circle', 'Square'];

test.describe.configure({ mode: 'serial' });

test('shape latency budgets get no retries — a retry would hide a budget overrun', () => {
  expect(test.info().project.retries).toBe(0);
});

type LatencyWindow = {
  __entries: PerformanceEventTiming[];
  __observer: PerformanceObserver;
  __longTasks: number[];
};

async function openThrottled(page: Page, eyes: 'Square' | 'Circle') {
  await page.goto('./');
  const content = 'w'.repeat(MAX_CONTENT_BYTES);
  await page.getByRole('textbox', { name: 'Text or link' }).fill(content);
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
  await openAccordion(page, 'Shapes');
  if (eyes === 'Circle') await chooseEyes(page, 'Circle', 'Circle');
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

// eye-style T15: the budget also holds with circle frames and pupils.
for (const eyes of ['Square', 'Circle'] as const) {
  test(`p95 ≤ 100 ms from choosing a dot shape to the updated preview, 504 bytes, 4× CPU, no long task > 100 ms: ${eyes} eyes`, async ({
    page,
  }) => {
    await openThrottled(page, eyes);
    const since = await page.evaluate(() => performance.now());

    for (let i = 0; i < CHOICES; i++) {
      await shapeRadio(page, CYCLE[i % CYCLE.length]!).click();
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
      `shape latency p95, ${eyes} eyes: ${p95(durations).toFixed(1)} ms (${reported.length}/${CHOICES} reported), long tasks [${longTasks.map((d) => d.toFixed(0)).join(', ')}] ms`,
    );

    const last = CYCLE[(CHOICES - 1) % CYCLE.length]!;
    await expect(shapeRadio(page, last)).toBeChecked();
    expect(
      reported.length,
      'too few choices reported an Event Timing entry',
    ).toBeGreaterThanOrEqual(Math.ceil(MIN_COVERAGE * CHOICES));
    expect(reported.length).toBeLessThanOrEqual(CHOICES);
    expect(p95(durations)).toBeLessThanOrEqual(BUDGET_MS);
    expect(longTasks.filter((d) => d > BUDGET_MS)).toEqual([]);
  });
}
