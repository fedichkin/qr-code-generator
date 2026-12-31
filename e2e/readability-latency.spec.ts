/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { MAX_CONTENT_BYTES } from './support/content';
import { shapeRadio, type ShapeName } from './support/dot-shape';
import { frameRadio } from './support/eyes';
import { TITLE, firePicker, hexField, picker } from './support/readability';

/*
 * readability-warning spec §6 «Час від застосування кольору до оновленого попередження» and
 * «"Наживо" з попередженням», at 4× CPU slowdown with the longest content (504 bytes).
 *
 * Each application is dispatched in the page, and its delay runs from the dispatch to the first
 * animation frame in which the preview has the new colours and the banner the expected reasons.
 * Every DOM mutation is also checked for «one update»: once the preview shows the new colours, the
 * banner is already updated. Hex codes are applied on the desktop viewport (sad.md §1 ¶4).
 *
 * The step-4 live budgets are re-run with colours that warn: swatches and a hex code (Event Timing,
 * as in colors-latency.spec.ts) and a picker drag; no long task may exceed 100 ms. So are steps 2,
 * 5 and 6 (review F2): typing up to 504 bytes and choosing dot and eye-frame shapes, with the banner
 * on screen the whole time.
 */

const BUDGET_MS = 100;
const MIN_REPORTED_MS = 16;
const MIN_COVERAGE = 0.8;
const APPLICATIONS = 20;

test.describe.configure({ mode: 'serial' });

test('readability latency budgets get no retries — a retry would hide a budget overrun', () => {
  expect(test.info().project.retries).toBe(0);
});

function p95(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.ceil(0.95 * sorted.length) - 1]!;
}

async function openThrottled(page: Page) {
  await page.goto('./');
  await page.getByRole('textbox', { name: 'Text or link' }).fill('w'.repeat(MAX_CONTENT_BYTES));
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}

/**
 * What an application changes, and the exact background + module colours of the preview and the
 * number of reasons it must produce. Each pair differs from the one before it in the cycle, so the
 * preview cannot look «done» before the application (review R2-3).
 */
type Shown = { bg: string; module: string; reasons: number };
type Step =
  | ({ kind: 'button'; name: 'Swap colors' | 'Reset colors' } & Shown)
  | ({ kind: 'swatch'; group: string; name: string; value: string } & Shown)
  | ({ kind: 'hex'; group: 'Module color'; value: string } & Shown);

/** Turns the warning on, changes it and turns it off, four times over: 20 applications. */
const CYCLE: Step[] = [
  { kind: 'button', name: 'Swap colors', bg: '#000000', module: '#ffffff', reasons: 1 }, // inversion on
  { kind: 'button', name: 'Swap colors', bg: '#ffffff', module: '#000000', reasons: 0 }, // off
  {
    kind: 'hex',
    group: 'Module color',
    value: '#fbe1e1',
    bg: '#ffffff',
    module: '#fbe1e1',
    reasons: 1,
  }, // low contrast on
  {
    kind: 'swatch',
    group: 'Background color',
    name: 'Sage #e3eedb',
    value: '#e3eedb',
    bg: '#e3eedb',
    module: '#fbe1e1',
    reasons: 1,
  }, // changed
  { kind: 'button', name: 'Reset colors', bg: '#ffffff', module: '#000000', reasons: 0 }, // off
];

/**
 * Applies `cycle` round-robin, APPLICATIONS times, and checks p95 ≤ 100 ms from each application to
 * the first frame with the new preview (its exact background + module pair, not yet shown before
 * the application) and the expected banner, all in one update.
 */
async function measureCycle(page: Page, cycle: readonly Step[], label: string) {
  const delays: number[] = [];
  const split: string[] = [];
  const early: string[] = [];

  for (let i = 0; i < APPLICATIONS; i++) {
    const step = cycle[i % cycle.length]!;
    if (step.kind === 'hex') await hexField(page, step.group).fill(step.value);

    const result = await page.evaluate(
      async ({ step, title }) => {
        const svgHost = document.querySelector('[role="img"]')!;
        const banner = () =>
          [...document.querySelectorAll('section')].find(
            (s) => s.querySelector('h2')?.textContent === title,
          );
        const reasons = () => banner()?.querySelectorAll('li').length ?? 0;
        const fills = () =>
          [...svgHost.querySelectorAll('svg > [fill]')].map((el) => el.getAttribute('fill'));
        // The background rect, then the dot path: the exact pair, not one colour that may already
        // be on screen as the old background or modules.
        const previewDone = () => {
          const [bg, module] = fills();
          return bg === step.bg && module === step.module;
        };
        const shownBefore = previewDone();
        const done = () => previewDone() && reasons() === step.reasons;
        let splitUpdate = false;
        const observer = new MutationObserver(() => {
          if (previewDone() && reasons() !== step.reasons) splitUpdate = true;
        });
        observer.observe(document.body, { subtree: true, childList: true, attributes: true });

        const start = performance.now();
        if (step.kind === 'button') {
          [...document.querySelectorAll('button')]
            .find((b) => b.textContent === step.name)!
            .click();
        } else if (step.kind === 'swatch') {
          const group = [...document.querySelectorAll('fieldset')].find((f) =>
            f.querySelector('legend')?.textContent?.includes(step.group),
          )!;
          group
            .querySelector<HTMLInputElement>(`input[type="radio"][value="${step.value}"]`)!
            .click();
        } else {
          const field = document.activeElement as HTMLInputElement;
          field.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }),
          );
        }
        const shownAt = await new Promise<number>((resolve) => {
          const check = () => (done() ? resolve(performance.now()) : requestAnimationFrame(check));
          requestAnimationFrame(check);
        });
        observer.disconnect();
        return { delay: shownAt - start, splitUpdate, shownBefore };
      },
      { step, title: TITLE },
    );
    delays.push(result.delay);
    if (result.splitUpdate) split.push(`application ${i + 1}`);
    if (result.shownBefore) early.push(`application ${i + 1}`);
  }

  console.log(
    `readability warning latency (${label}) p95: ${p95(delays).toFixed(1)} ms over ${delays.length} applications`,
  );
  expect(delays).toHaveLength(APPLICATIONS);
  expect(early, 'the preview already showed the expected colours before the application').toEqual(
    [],
  );
  expect(split, 'the preview showed new colours before the warning caught up').toEqual([]);
  expect(p95(delays)).toBeLessThanOrEqual(BUDGET_MS);
}

test('p95 ≤ 100 ms from applying a colour to the updated warning, in the same update as the preview', async ({
  page,
}) => {
  await openThrottled(page);
  await measureCycle(page, CYCLE, 'desktop');
});

/*
 * sad.md §1 ¶4 and §10 QG-2 (review F3): every path but the hex code is also timed on a phone, where
 * the banner stands last in the preview card, and the part under the preview bar puts its height
 * through a ResizeObserver into --bar-warning-height on each appearance and change.
 */
const PHONE_CYCLE: Step[] = [
  { kind: 'button', name: 'Swap colors', bg: '#000000', module: '#ffffff', reasons: 1 }, // inversion on
  {
    kind: 'swatch',
    group: 'Background color',
    name: 'Sage #e3eedb',
    value: '#e3eedb',
    bg: '#e3eedb',
    module: '#ffffff',
    reasons: 2,
  }, // + low contrast
  { kind: 'button', name: 'Reset colors', bg: '#ffffff', module: '#000000', reasons: 0 }, // off
  {
    kind: 'swatch',
    group: 'Background color',
    name: 'Sage #e3eedb',
    value: '#e3eedb',
    bg: '#e3eedb',
    module: '#000000',
    reasons: 0,
  }, // still off
  { kind: 'button', name: 'Reset colors', bg: '#ffffff', module: '#000000', reasons: 0 }, // back to white
];

test.describe('phone 360×640', () => {
  test.use({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });

  test('p95 ≤ 100 ms from Swap / swatch / Reset to the updated warning, in the same update as the preview', async ({
    page,
  }) => {
    await openThrottled(page);
    await measureCycle(page, PHONE_CYCLE, 'phone 360×640');
  });
});

type LatencyWindow = { __entries: PerformanceEventTiming[]; __observer: PerformanceObserver };

test('step-4 swatch and hex budgets hold while the warning shows (Event Timing)', async ({
  page,
}) => {
  await openThrottled(page);
  // Light modules on Cream: every following background swatch keeps a warning on screen.
  await hexField(page, 'Module color').fill('#fbe1e1');
  await hexField(page, 'Module color').press('Enter');
  await expect(page.getByRole('region', { name: TITLE })).toBeVisible();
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
  const since = await page.evaluate(() => performance.now());
  const backgrounds = ['Cream #fff6dc', 'Peach #fde8d7', 'Apricot #fcd5b5', 'Sage #e3eedb'];

  for (let i = 0; i < APPLICATIONS; i++) {
    await page
      .getByRole('group', { name: 'Background color', exact: true })
      .getByRole('radio', { name: backgrounds[i % backgrounds.length]!, exact: true })
      .click();
    await expect(page.getByRole('region', { name: TITLE })).toBeVisible();
  }
  await hexField(page, 'Module color').fill('#fefefe');
  await hexField(page, 'Module color').press('Enter');
  await expect(page.getByRole('region', { name: TITLE })).toBeVisible();

  const reported = await page.evaluate(async (start) => {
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
  const interactions = APPLICATIONS + 1;
  const durations = [
    ...reported,
    ...Array<number>(Math.max(0, interactions - reported.length)).fill(MIN_REPORTED_MS),
  ];
  console.log(
    `colour latency with the warning shown p95: ${p95(durations).toFixed(1)} ms (${reported.length}/${interactions} reported)`,
  );
  expect(reported.length).toBeGreaterThanOrEqual(Math.ceil(MIN_COVERAGE * interactions));
  expect(p95(durations)).toBeLessThanOrEqual(BUDGET_MS);
});

test('a picker drag across the threshold: the newest colour shows within 100 ms (p95), no long task > 100 ms', async ({
  page,
}) => {
  await openThrottled(page);
  const result = await picker(page, 'Module color').evaluate(async (element) => {
    const input = element as HTMLInputElement;
    const svgHost = document.querySelector('[role="img"]')!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    // Grey ramp from dark to near-white on white: crosses the 4:1 threshold on the way.
    const colours = Array.from({ length: 60 }, (_, i) => {
      const v = (i * 4 + 16).toString(16).padStart(2, '0');
      return `#${v}${v}${v}`;
    });
    const sentAt = new Map<string, number>();
    const shownAt = new Map<string, number>();
    const longTasks: number[] = [];
    const longTaskObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) longTasks.push(entry.duration);
    });
    longTaskObserver.observe({ type: 'longtask', buffered: false });
    const fill = () => svgHost.querySelector('svg > path')?.getAttribute('fill') ?? null;
    const mutations = new MutationObserver(() => {
      const shown = fill();
      if (shown && sentAt.has(shown) && !shownAt.has(shown)) {
        requestAnimationFrame(() => {
          if (!shownAt.has(shown)) shownAt.set(shown, performance.now());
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
    return {
      delays: [...shownAt].map(([colour, at]) => at - sentAt.get(colour)!),
      last: colours.at(-1)!,
      finalFill: fill(),
      longTasks,
    };
  });
  // The drag ends near white on white: the banner shows the low-contrast warning live.
  await expect(page.getByRole('region', { name: TITLE })).toBeVisible();
  await firePicker(picker(page, 'Module color'), result.last, 'change');

  console.log(
    `module picker drag with the warning: ${result.delays.length}/60 colours shown, p95 ${p95(result.delays).toFixed(1)} ms, long tasks [${result.longTasks.map((d) => d.toFixed(0)).join(', ')}] ms`,
  );
  expect(result.finalFill).toBe(result.last);
  expect(p95(result.delays)).toBeLessThanOrEqual(BUDGET_MS);
  expect(result.longTasks.filter((d) => d > BUDGET_MS)).toEqual([]);
});

type TimedWindow = {
  __timed: PerformanceEventTiming[];
  __timedObserver: PerformanceObserver;
  __longTasks: number[];
  __longTaskObserver: PerformanceObserver;
};

/** Starts recording Event Timing entries and long tasks; returns when recording began. */
async function startTiming(page: Page): Promise<number> {
  return page.evaluate((threshold) => {
    const w = window as unknown as TimedWindow;
    w.__timed = [];
    w.__longTasks = [];
    w.__timedObserver = new PerformanceObserver((list) => {
      w.__timed.push(...(list.getEntries() as PerformanceEventTiming[]));
    });
    w.__timedObserver.observe({
      type: 'event',
      durationThreshold: threshold,
      buffered: false,
    } as PerformanceObserverInit);
    w.__longTaskObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) w.__longTasks.push(entry.duration);
    });
    w.__longTaskObserver.observe({ type: 'longtask', buffered: false });
    return performance.now();
  }, MIN_REPORTED_MS);
}

/** The longest entry per interaction since `since`, and every long task recorded. */
async function stopTiming(page: Page, since: number) {
  return page.evaluate(async (start) => {
    const w = window as unknown as TimedWindow;
    await new Promise<void>((resolve) => requestIdleCallback(() => resolve(), { timeout: 1000 }));
    w.__timed.push(...(w.__timedObserver.takeRecords() as PerformanceEventTiming[]));
    w.__longTaskObserver.takeRecords().forEach((entry) => w.__longTasks.push(entry.duration));
    w.__timedObserver.disconnect();
    w.__longTaskObserver.disconnect();
    const longest = new Map<number, number>();
    for (const entry of w.__timed) {
      if (!entry.interactionId || entry.startTime < start) continue;
      longest.set(
        entry.interactionId,
        Math.max(longest.get(entry.interactionId) ?? 0, entry.duration),
      );
    }
    return { reported: [...longest.values()], longTasks: w.__longTasks };
  }, since);
}

function expectBudget(
  label: string,
  { reported, longTasks }: { reported: number[]; longTasks: number[] },
  interactions: number,
) {
  const durations = [
    ...reported,
    ...Array<number>(Math.max(0, interactions - reported.length)).fill(MIN_REPORTED_MS),
  ];
  console.log(
    `${label} with the warning shown p95: ${p95(durations).toFixed(1)} ms (${reported.length}/${interactions} reported), long tasks [${longTasks.map((d) => d.toFixed(0)).join(', ')}] ms`,
  );
  expect(reported.length).toBeGreaterThanOrEqual(Math.ceil(MIN_COVERAGE * interactions));
  expect(reported.length).toBeLessThanOrEqual(interactions);
  expect(p95(durations)).toBeLessThanOrEqual(BUDGET_MS);
  expect(longTasks.filter((d) => d > BUDGET_MS)).toEqual([]);
}

const nextFrame = (page: Page) =>
  page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve))),
  );

/** Swap colors: white modules on black give the inversion warning, which stays on screen. */
async function showInversion(page: Page) {
  await page.getByRole('button', { name: 'Swap colors', exact: true }).click();
  await expect(page.getByRole('region', { name: TITLE })).toBeVisible();
}

test('step 2: typing up to 504 bytes keeps p95 ≤ 100 ms while the warning shows, no long task > 100 ms', async ({
  page,
}) => {
  const KEYSTROKES = 50;
  await page.goto('./');
  const field = page.getByRole('textbox', { name: 'Text or link' });
  await field.fill('w'.repeat(MAX_CONTENT_BYTES - KEYSTROKES));
  await showInversion(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await field.focus();
  await field.press('End');

  const since = await startTiming(page);
  for (let i = 0; i < KEYSTROKES; i++) {
    await page.keyboard.press('abcdefghij'[i % 10]!);
    await nextFrame(page);
  }
  await nextFrame(page);
  const timing = await stopTiming(page, since);

  expect(await field.inputValue()).toHaveLength(MAX_CONTENT_BYTES);
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
  await expect(page.getByRole('region', { name: TITLE })).toBeVisible();
  expectBudget('typing to 504 bytes', timing, KEYSTROKES);
});

test('steps 5 and 6: choosing dot and eye-frame shapes keeps p95 ≤ 100 ms while the warning shows, 504 bytes', async ({
  page,
}) => {
  await openThrottled(page);
  await showInversion(page);
  await openAccordion(page, 'Shapes');
  const dots: ShapeName[] = ['Rounded', 'Circle', 'Square'];
  const frames: ShapeName[] = ['Rounded', 'Circle', 'Square'];

  const since = await startTiming(page);
  for (let i = 0; i < APPLICATIONS; i++) {
    const radio =
      i % 2 === 0
        ? shapeRadio(page, dots[(i / 2) % 3]!)
        : frameRadio(page, frames[((i - 1) / 2) % 3]!);
    await radio.click();
    await expect(radio).toBeChecked();
    await expect(page.getByRole('region', { name: TITLE })).toBeVisible();
  }
  const timing = await stopTiming(page, since);

  expectBudget('dot and eye-frame shapes', timing, APPLICATIONS);
});
