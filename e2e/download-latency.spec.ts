/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { MAX_CONTENT_BYTES } from './support/content';

/*
 * spec §6 NFR: p95 from a click on «Download PNG» to the file being handed to the browser ≤ 1 s,
 * and ≤ 200 ms for «Download SVG», for content one byte below the limit, at 4× CPU slowdown,
 * 20 clicks each. The hand-off moment is the click on the `a[download]` link (feature ADR-0001),
 * timed inside the page. An overrun is a reason to revisit ADR-0003, not the budget.
 *
 * Runs in the `latency` project: one worker, after the parallel suite, no retries.
 */

const CLICKS = 20;
const BUDGET_MS = { PNG: 1000, SVG: 200 } as const;

type HandOffWindow = Window & { __handOff: ((at: number) => void) | null };

test.describe.configure({ mode: 'serial' });

test('latency budgets get no retries — a retry would hide a budget overrun', () => {
  expect(test.info().project.retries).toBe(0);
});

async function openThrottled(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as HandOffWindow;
    w.__handOff = null;
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      if (this.hasAttribute('download')) w.__handOff?.(performance.now());
      click.call(this);
    };
  });
  await page.goto('./');
  await page.getByRole('textbox', { name: 'Text or link' }).fill('a'.repeat(MAX_CONTENT_BYTES - 1));
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}

/** Milliseconds from the button click to the download link click, measured in the page. */
function timeHandOff(page: Page, format: 'SVG' | 'PNG'): Promise<number> {
  return page.evaluate((name) => {
    const w = window as unknown as HandOffWindow;
    const button = [...document.querySelectorAll('button')].find((b) => b.textContent === name)!;
    return new Promise<number>((resolve) => {
      const start = performance.now();
      w.__handOff = (at) => {
        w.__handOff = null;
        resolve(at - start);
      };
      button.click();
    });
  }, `Download ${format}`);
}

function p95(samples: number[]) {
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.ceil(0.95 * sorted.length) - 1]!;
}

for (const format of ['PNG', 'SVG'] as const) {
  test(`${format} hand-off p95 ≤ ${BUDGET_MS[format] === 1000 ? '1 s' : '200 ms'} at 4× CPU`, async ({
    page,
  }) => {
    await openThrottled(page);
    const button = page.getByRole('button', { name: `Download ${format}`, exact: true });

    const samples: number[] = [];
    for (let i = 0; i < CLICKS; i++) {
      samples.push(await timeHandOff(page, format));
      await expect(button).not.toHaveAttribute('aria-disabled');
    }

    const result = p95(samples);
    console.log(
      `${format} hand-off p95: ${result.toFixed(1)} ms (max ${Math.max(...samples).toFixed(1)} ms)`,
    );
    expect(samples).toHaveLength(CLICKS);
    expect(result).toBeLessThanOrEqual(BUDGET_MS[format]);
  });
}
