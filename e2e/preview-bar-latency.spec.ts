/// <reference lib="dom" />
import { expect, test } from '@playwright/test';
import { MAX_CONTENT_BYTES } from './support/content';
import { expectBar, scrollSquareBottomTo } from './support/preview-bar';

/*
 * c3-redesign spec §6 «"Наживо" зі смужкою прев'ю»: at 4× CPU slowdown with the longest content
 * (504 bytes) and the bar on screen, a color, a shape or a typed character shows in the thumbnail —
 * and a risk under the bar — within 100 ms (p95), in the same update as in the preview.
 */

const BUDGET_MS = 100;
const APPLICATIONS = 20;

const p95 = (values: number[]) =>
  [...values].sort((a, b) => a - b)[Math.ceil(0.95 * values.length) - 1]!;

test('preview bar latency budgets get no retries', () => {
  expect(test.info().project.retries).toBe(0);
});

test.describe('phone 360×640', () => {
  test.use({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });

  for (const kind of ['colors', 'shapes', 'typing'] as const) {
    test(`p95 ≤ 100 ms from ${kind} to the thumbnail, in the same update as the preview`, async ({
      page,
    }) => {
      await page.goto('./');
      const field = page.getByRole('textbox', { name: 'Text or link' });
      await field.fill('w'.repeat(MAX_CONTENT_BYTES - APPLICATIONS));
      await field.blur();
      await scrollSquareBottomTo(page, -100);
      await expectBar(page, 'shown');
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

      const { delays, split } = await page.evaluate(
        async ({ kind, times }) => {
          const card = document.querySelector('[role="img"]')!;
          const bar = document.querySelector('[data-preview-bar]')!;
          const drawn = (host: Element) => host.querySelector('svg')?.outerHTML;
          const risky = () => !!document.querySelector('[aria-label="Preview"] section');
          /** The thumbnail shows the card's code, and the bar a warning exactly when the card does. */
          const inStep = () =>
            drawn(bar) === drawn(card) && risky() === /scanner|brightness/.test(bar.textContent!);
          const radios = (group: string) => [
            ...[...document.querySelectorAll('fieldset')]
              .find((f) => f.querySelector('legend')?.textContent?.includes(group))!
              .querySelectorAll<HTMLInputElement>('input[type="radio"]'),
          ];
          const press = (name: string) =>
            [...document.querySelectorAll('button')].find((b) => b.textContent === name)!.click();
          const text = document.querySelector('textarea')!;
          const type = (value: string) => {
            Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(
              text,
              value,
            );
            text.dispatchEvent(new Event('input', { bubbles: true }));
          };
          const actions = {
            // The inversion warning comes on, changes nothing else, goes off; then a swatch and back.
            colors: (i: number) => {
              if (i % 4 === 0) press('Swap colors');
              else if (i % 4 === 2) radios('Module color')[2]!.click();
              else press('Reset colors');
            },
            shapes: (i: number) => radios('Dot shape')[(i + 1) % 3]!.click(),
            typing: () => type(`${text.value}x`),
          };

          let split = 0;
          const observer = new MutationObserver(() => {
            if (!inStep()) split++;
          });
          observer.observe(document.body, { subtree: true, childList: true, attributes: true });
          const delays: number[] = [];
          for (let i = 0; i < times; i++) {
            const before = drawn(bar);
            const start = performance.now();
            actions[kind](i);
            await new Promise<void>((resolve) => {
              const check = () =>
                drawn(bar) !== before && inStep() ? resolve() : requestAnimationFrame(check);
              requestAnimationFrame(check);
            });
            delays.push(performance.now() - start);
            await new Promise((resolve) => setTimeout(resolve, 30));
          }
          observer.disconnect();
          return { delays, split };
        },
        { kind, times: APPLICATIONS },
      );

      console.log(`preview bar latency (${kind}) p95: ${p95(delays).toFixed(1)} ms`);
      expect(delays).toHaveLength(APPLICATIONS);
      expect(split, 'updates in which the bar lagged behind the card').toBe(0);
      expect(p95(delays)).toBeLessThanOrEqual(BUDGET_MS);
    });
  }
});
