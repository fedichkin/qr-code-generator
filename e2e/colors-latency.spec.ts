/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { MAX_CONTENT_BYTES } from './support/content';
import { shapeRadio, type ShapeName } from './support/dot-shape';
import { chooseEyes } from './support/eyes';

/*
 * qr-colors spec §6 «Час від вибору зразка чи застосування hex-коду до оновленого прев'ю» and
 * «Перетягування в системному виборі кольору», at 4× CPU slowdown with content one step below the
 * capacity limit.
 *
 * Swatches and the hex field — Event Timing API, as in latency.spec.ts: the longest entry per
 * `interactionId` runs from the event to the next paint after its handlers; a missing entry counts
 * as the 16 ms minimum, and most interactions must report one.
 *
 * Picker drag — Playwright cannot drive the native panel, so the page dispatches 60 synthetic
 * `input` events 33 ms apart (30/s). For every colour the preview shows, the delay is «event →
 * first animation frame after the preview SVG got that fill». Skipped intermediate colours are
 * allowed; the last one must show. Long tasks over 100 ms fail the test.
 *
 * dot-shape spec §6 «"Наживо" з неквадратною формою»: both budgets also hold with circle dots, so
 * each test runs once per shape (Square, Circle). eye-style T15: the Circle run also has circle
 * frames and pupils, and the drag runs on the pupil picker too (the page now has three fields).
 */

const BUDGET_MS = 100;
const MIN_REPORTED_MS = 16;
const MIN_COVERAGE = 0.8;
const SELECTIONS = 20;

const MODULE_SWATCHES = [
  'Espresso #2a1e16',
  'Burgundy #7a1f2b',
  'Rust #9a3b12',
  'Olive #4a5a1c',
  'Plum #4b2a4f',
];
const BACKGROUND_SWATCHES = [
  'Cream #fff6dc',
  'Peach #fde8d7',
  'Apricot #fcd5b5',
  'Blush #fbe1e1',
  'Sage #e3eedb',
];

test.describe.configure({ mode: 'serial' });

test('colour latency budgets get no retries — a retry would hide a budget overrun', () => {
  expect(test.info().project.retries).toBe(0);
});

type LatencyWindow = { __entries: PerformanceEventTiming[]; __observer: PerformanceObserver };

async function openThrottled(page: Page, shape: ShapeName) {
  await page.goto('./');
  await page.getByRole('textbox', { name: 'Text or link' }).fill('w'.repeat(MAX_CONTENT_BYTES - 1));
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
  await openAccordion(page, 'Shapes');
  if (shape !== 'Square') {
    await shapeRadio(page, shape).click();
    await chooseEyes(page, 'Circle', 'Circle');
  }
  await expect(shapeRadio(page, shape)).toBeChecked();
  await openAccordion(page, 'Colors');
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

async function previewFills(page: Page) {
  return page
    .getByRole('img')
    .locator('svg > [fill]')
    .evaluateAll((elements) => [...new Set(elements.map((el) => el.getAttribute('fill')))]);
}

for (const shape of ['Square', 'Circle'] as const) {
  test(`p95 ≤ 100 ms from choosing a swatch or applying a hex code to the updated preview: ${shape}`, async ({
    page,
  }) => {
    await openThrottled(page, shape);
    const since = await page.evaluate(() => performance.now());

    for (let i = 0; i < SELECTIONS; i++) {
      const [group, names] =
        i % 2 === 0
          ? (['Module color', MODULE_SWATCHES] as const)
          : (['Background color', BACKGROUND_SWATCHES] as const);
      await page
        .getByRole('group', { name: group, exact: true })
        .getByRole('radio', { name: names[Math.floor(i / 2) % names.length]!, exact: true })
        .click();
      await nextFrame(page);
    }
    const hex = page
      .getByRole('group', { name: 'Module color', exact: true })
      .getByRole('textbox', { name: 'Hex code' });
    await hex.fill('#7a1f2b');
    await nextFrame(page);
    const hexSince = await page.evaluate(() => performance.now());
    await hex.press('Enter');
    await nextFrame(page);
    await nextFrame(page);

    const interactions = SELECTIONS + 1;
    const reported = await readInteractions(page, since);
    const hexReported = await readInteractions(page, hexSince);
    const durations = [
      ...reported,
      ...Array<number>(Math.max(0, interactions - reported.length)).fill(MIN_REPORTED_MS),
    ];
    console.log(
      `colour latency p95, ${shape}: ${p95(durations).toFixed(1)} ms (${reported.length}/${interactions} reported; hex Enter ${hexReported.map((d) => d.toFixed(0)).join(', ')} ms)`,
    );

    expect(await previewFills(page)).toContain('#7a1f2b');
    expect(
      reported.length,
      'too few interactions reported an Event Timing entry',
    ).toBeGreaterThanOrEqual(Math.ceil(MIN_COVERAGE * interactions));
    expect(reported.length).toBeLessThanOrEqual(interactions);
    expect(p95(durations)).toBeLessThanOrEqual(BUDGET_MS);
  });

  for (const [target, layer] of [
    ['module', 1],
    ['pupil', 3],
  ] as const) {
    test(`dragging the ${target} picker at 30 events/s: the newest colour shows within 100 ms (p95), the last always, no long task > 100 ms: ${shape}`, async ({
      page,
    }) => {
      await openThrottled(page, shape);
      const picker = page.getByLabel(`Pick ${target} color`);

      const result = await picker.evaluate(async (element, layer) => {
        const input = element as HTMLInputElement;
        const svgHost = document.querySelector('[role="img"]')!;
        const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
        const colours = Array.from(
          { length: 60 },
          (_, i) => `#${(i * 4).toString(16).padStart(2, '0')}2040`,
        );
        const sentAt = new Map<string, number>();
        const shownAt = new Map<string, number>();
        const longTasks: number[] = [];

        const longTaskObserver = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) longTasks.push(entry.duration);
        });
        longTaskObserver.observe({ type: 'longtask', buffered: false });

        // The layer the picker paints: dots (1st path) for the modules, pupils (3rd) for the pupil.
        const moduleFill = () =>
          svgHost.querySelector(`svg > path:nth-of-type(${layer})`)?.getAttribute('fill') ?? null;
        const mutations = new MutationObserver(() => {
          const fill = moduleFill();
          if (fill && sentAt.has(fill) && !shownAt.has(fill)) {
            requestAnimationFrame(() => {
              if (!shownAt.has(fill)) shownAt.set(fill, performance.now());
            });
          }
        });
        mutations.observe(svgHost, { subtree: true, childList: true, attributes: true });

        for (const colour of colours) {
          sentAt.set(colour, performance.now());
          setValue.call(input, colour);
          input.dispatchEvent(new Event('input', { bubbles: true }));
          await new Promise((resolve) => setTimeout(resolve, 33));
        }
        await new Promise((resolve) => setTimeout(resolve, 500));
        mutations.disconnect();
        longTaskObserver.takeRecords().forEach((entry) => longTasks.push(entry.duration));
        longTaskObserver.disconnect();

        const delays = [...shownAt].map(([colour, at]) => at - sentAt.get(colour)!);
        return {
          delays,
          sent: colours.length,
          last: colours.at(-1)!,
          lastShown: shownAt.has(colours.at(-1)!),
          finalFill: moduleFill(),
          longTasks,
        };
      }, layer);

      console.log(
        `${target} picker drag, ${shape}: ${result.delays.length}/${result.sent} colours shown, p95 ${p95(result.delays).toFixed(1)} ms, long tasks [${result.longTasks.map((d) => d.toFixed(0)).join(', ')}] ms`,
      );
      expect(result.delays.length).toBeGreaterThan(0);
      expect(result.lastShown, 'the last colour of the drag must show').toBe(true);
      expect(result.finalFill).toBe(result.last);
      expect(p95(result.delays)).toBeLessThanOrEqual(BUDGET_MS);
      expect(result.longTasks.filter((d) => d > BUDGET_MS)).toEqual([]);
    });
  }
}
