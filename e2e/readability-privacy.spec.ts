/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import {
  TEXT,
  applyHex,
  colorGroup,
  hexField,
  warningItems,
  warningRegion,
} from './support/readability';

/*
 * readability-warning spec §5 AC-12 + sad §8 «Приватність і CSP»: neither the colors nor the fact
 * of a warning are stored or sent, the rule makes no request and raises no CSP violation, a reload
 * starts black on white without a warning, and a bfcache restore shows the warning for the kept
 * colors without announcing it again (that restore needs its own browser launch:
 * `readability-bfcache.spec.ts`). Against the production build.
 */

const field = (page: Page) => page.getByRole('textbox', { name: 'Text or link' });

function collectCspViolations(page: Page): string[] {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  page.on('pageerror', (error) => violations.push(`pageerror: ${error.message}`));
  return violations;
}

async function expectStandardWithoutWarning(page: Page) {
  await expect(hexField(page, 'Module color')).toHaveValue('#000000');
  await expect(hexField(page, 'Background color')).toHaveValue('#ffffff');
  await expect(warningRegion(page)).toHaveCount(0);
}

test('the warning stores nothing, sends nothing and raises no CSP violation; a reload starts clean', async ({
  page,
}) => {
  const violations = collectCspViolations(page);
  await page.goto('./', { waitUntil: 'load' });
  const url = page.url();
  const requests: string[] = [];
  page.on('request', (request) => requests.push(`${request.method()} ${request.url()}`));

  await field(page).fill('https://example.com');
  // Appearance, change and disappearance of the warning, through several ways of changing colors.
  await page.getByRole('button', { name: 'Swap colors' }).click();
  await expect(warningItems(page)).toHaveText([TEXT.inversion]);
  await applyHex(page, 'Pupil color', '#7a1f2b');
  await expect(warningItems(page)).toHaveText([TEXT.inversion, TEXT.pupilLighter]);
  await page.getByRole('button', { name: 'Reset colors' }).click();
  await expect(warningRegion(page)).toHaveCount(0);
  await colorGroup(page, 'Background color').getByRole('radio', { name: 'Cream #fff6dc' }).click();
  await applyHex(page, 'Module color', '#fbe1e1');
  await expect(warningItems(page)).toHaveText([TEXT.moduleDarker]);
  await page.getByRole('button', { name: 'Reset colors' }).click();
  await page.getByRole('button', { name: 'Swap colors' }).click();
  await expect(warningItems(page)).toHaveText([TEXT.inversion]);

  expect(page.url()).toBe(url);
  const stored = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    cookie: document.cookie,
    databases: (await indexedDB.databases()).length,
    historyState: history.state as unknown,
  }));
  expect(stored).toEqual({ local: 0, session: 0, cookie: '', databases: 0, historyState: null });
  expect(await page.context().cookies()).toEqual([]);
  expect(requests).toEqual([]);
  expect(violations).toEqual([]);

  await page.reload();
  await expectStandardWithoutWarning(page);
  expect(violations).toEqual([]);

  const second = await page.context().newPage();
  await second.goto('./');
  await expectStandardWithoutWarning(second);
});
