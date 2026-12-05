/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';

/*
 * AC-07 on every frame: the preview never shows an undimmed, unlabelled code («QR code for your
 * text») that encodes anything other than what is in the field right now. A requestAnimationFrame
 * sampler records, just before each paint, the field value, the preview's accessible name and its
 * SVG. Afterwards every frame named «current» is compared with the settled current code for that
 * frame's field value. A preview that lags the field by even one frame (useDeferredValue, an async
 * encode) fails here, while component tests under act() would not see it (review F2).
 */

const CURRENT = 'QR code for your text';
const TOO_LONG = 'a'.repeat(505); // 504 UTF-8 bytes is the limit (ADR-0009)

interface Frame {
  readonly value: string;
  readonly label: string | null;
  readonly svg: string | null;
}

type SamplerWindow = { __frames: Frame[]; __sampling: boolean };

async function startSampling(page: Page) {
  await page.evaluate(() => {
    const w = window as unknown as SamplerWindow;
    w.__frames = [];
    w.__sampling = true;
    const sample = () => {
      if (!w.__sampling) return;
      const field = document.querySelector('textarea')!;
      const preview = document.querySelector('[role="img"]');
      w.__frames.push({
        value: field.value,
        label: preview?.getAttribute('aria-label') ?? null,
        svg: preview?.querySelector('svg')?.outerHTML ?? null,
      });
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

async function stopSampling(page: Page): Promise<Frame[]> {
  return page.evaluate(() => {
    const w = window as unknown as SamplerWindow;
    w.__sampling = false;
    return w.__frames;
  });
}

/** A paste as the browser does it: native value setter + one input event, in one task. */
async function paste(page: Page, text: string) {
  await page.evaluate((value) => {
    const field = document.querySelector('textarea')!;
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!;
    setter.call(field, field.value + value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }, text);
}

const nextFrames = (page: Page, count: number) =>
  page.evaluate(
    (n) =>
      new Promise<void>((resolve) => {
        const step = (left: number) =>
          left === 0 ? resolve() : requestAnimationFrame(() => step(left - 1));
        step(n);
      }),
    count,
  );

/** The settled current SVG for each value, read back from the page after it has rendered. */
async function settledCurrentSvgs(page: Page, values: Iterable<string>) {
  const field = page.getByRole('textbox', { name: 'Text or link' });
  const settled = new Map<string, string>();
  for (const value of values) {
    await field.fill(value);
    const preview = page.getByRole('img', { name: CURRENT, exact: true });
    await expect(preview).toBeVisible();
    settled.set(value, await preview.locator('svg').evaluate((svg) => svg.outerHTML));
  }
  return settled;
}

/** Frames that break AC-07: named «current» but not the settled code for the field's value. */
function violations(frames: readonly Frame[], settled: ReadonlyMap<string, string>) {
  return frames.filter(
    (frame) => frame.label === CURRENT && frame.svg !== settled.get(frame.value),
  );
}

async function sampleScenario(page: Page) {
  const field = page.getByRole('textbox', { name: 'Text or link' });
  await field.focus();
  await startSampling(page);

  // Fast typing: 8 ms between keys, under one frame, so keys land between and within frames.
  await page.keyboard.type('https://example.dev/qr?x=1', { delay: 8 });
  await nextFrames(page, 2);
  // A large paste that overflows the code right after a current code (current → stale).
  await paste(page, TOO_LONG);
  await nextFrames(page, 3);
  // Back under the limit (stale → current), then emptied (current → demo).
  await field.fill('Привіт, світ 👋 ');
  await nextFrames(page, 3);
  await field.fill('');
  await nextFrames(page, 3);

  return stopSampling(page);
}

test('AC-07: no frame names a code «current» unless it encodes exactly the field value', async ({
  page,
}) => {
  await page.goto('./');
  const frames = await sampleScenario(page);

  const currentValues = new Set(
    frames.filter((frame) => frame.label === CURRENT).map((f) => f.value),
  );
  const settled = await settledCurrentSvgs(page, currentValues);
  console.log(`frames: ${frames.length}, current values: ${currentValues.size}`);

  // The sampler really saw the scenario: many frames, many distinct current values.
  expect(frames.length).toBeGreaterThan(20);
  expect(currentValues.size).toBeGreaterThan(10);
  // Too long or blank content is never shown as a current code.
  expect(
    frames.filter(
      (f) => f.label === CURRENT && (f.value.trim() === '' || f.value.endsWith(TOO_LONG)),
    ),
  ).toEqual([]);
  expect(violations(frames, settled)).toEqual([]);

  // Control: the same frames with the preview one frame behind the field would be caught.
  const lagged = frames.slice(1).map((frame, i) => ({ ...frame, svg: frames[i]!.svg }));
  expect(violations(lagged, settled).length).toBeGreaterThan(0);
});
