/// <reference lib="dom" />
import type { Page } from '@playwright/test';

/**
 * The content limit as the e2e suite sees it: 504 UTF-8 bytes, version 17 at ECC M (ADR-0009).
 * Written out here on purpose instead of imported from `src`, so the browser tests stay an
 * independent reference — a wrong limit in the code is a failing test, not a silently shifted one.
 */
export const MAX_CONTENT_BYTES = 504;

/** One byte over the limit: the shortest content that no longer fits a QR code. */
export const TOO_LONG = 'a'.repeat(MAX_CONTENT_BYTES + 1);

/**
 * Append `text` to the field the way a paste does it — native value setter plus one input event,
 * in one task — and resolve with the milliseconds from the change to the next painted frame.
 */
export function appendAsPaste(page: Page, text: string): Promise<number> {
  return page.evaluate(async (value) => {
    const field = document.querySelector('textarea')!;
    const setValue = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!;
    const start = performance.now();
    setValue.call(field, field.value + value);
    field.dispatchEvent(new Event('input', { bubbles: true }));
    await new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve)));
    return performance.now() - start;
  }, text);
}
