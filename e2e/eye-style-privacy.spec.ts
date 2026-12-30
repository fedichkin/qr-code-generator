/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { contentField, showCurrent } from './support/dot-shape';
import { previewMarkup } from './support/download';
import {
  EYE_SHAPES,
  applyPupil,
  chooseEyes,
  frameRadio,
  pupilGroup,
  pupilRadio,
  samePupilAsModule,
} from './support/eyes';

/*
 * eye-style spec §5 AC-14 + §6 «Робота під production-політикою безпеки», sad §8 «Приватність і
 * сховище»: eye shapes and the pupil colour are never stored or sent, changing them raises no CSP
 * violation and makes no request, and a reload or a fresh load starts on square eyes with the pupil
 * following the module colour (`eye-style-bfcache.spec.ts` covers the bfcache restore, which needs
 * its own browser launch). Against the production build.
 */

const CONTENT = 'https://example.com';

/** Square frame and pupil checked, "Same as module color" checked, and square eyes drawn. */
async function expectDefaultEyes(page: Page, name = 'Example QR code') {
  await openAccordion(page, 'Shapes');
  await expect(frameRadio(page, 'Square')).toBeChecked();
  await expect(pupilRadio(page, 'Square')).toBeChecked();
  for (const shape of ['Rounded', 'Circle'] as const) {
    await expect(frameRadio(page, shape)).not.toBeChecked();
    await expect(pupilRadio(page, shape)).not.toBeChecked();
  }
  await openAccordion(page, 'Colors');
  await expect(samePupilAsModule(page)).toBeChecked();
  const [, frames, pupils] = [...(await previewMarkup(page, name)).matchAll(/<path ([^>]*)\/>/g)];
  expect(frames![1]).not.toMatch(/d="[^"]*a/);
  expect(pupils![1]).not.toMatch(/d="[^"]*a/);
  expect(pupils![1]).toContain('fill="#000000"');
}

test('changing the eyes and the pupil colour stores nothing, sends nothing and raises no CSP violation', async ({
  page,
}) => {
  const violations: string[] = [];
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  page.on('pageerror', (error) => violations.push(`pageerror: ${error.message}`));
  await page.goto('./', { waitUntil: 'load' });
  const url = page.url();
  const requests: string[] = [];
  page.on('request', (request) => requests.push(`${request.method()} ${request.url()}`));

  await showCurrent(page, CONTENT);
  for (const frame of EYE_SHAPES) {
    for (const pupil of EYE_SHAPES) await chooseEyes(page, frame, pupil);
  }
  await openAccordion(page, 'Colors');
  await pupilGroup(page).getByRole('radio', { name: 'Rust #9a3b12' }).check();
  await applyPupil(page, '#c8553d');
  await samePupilAsModule(page).check();
  await applyPupil(page, '#4a5a1c');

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
});

test('a reload, and a new page in the same browser, start on square eyes and "Same as module color"', async ({
  page,
}) => {
  await page.goto('./');
  await chooseEyes(page, 'Circle', 'Rounded');
  await applyPupil(page, '#c8553d');

  await page.reload();
  await expectDefaultEyes(page);

  await chooseEyes(page, 'Circle', 'Circle');
  const second = await page.context().newPage();
  await second.goto('./');
  await expectDefaultEyes(second);
});

test('Back to a page the browser loads anew shows square eyes, not the radios it could refill (AC-14)', async ({
  page,
}) => {
  // Playwright's Chromium runs with the bfcache off, so Back always loads the page anew here.
  await page.addInitScript(() => {
    addEventListener('pageshow', (event) => {
      (window as unknown as { __restored: boolean }).__restored = event.persisted;
    });
  });
  await page.goto('./');
  const stylesheet = await page.locator('link[rel="stylesheet"]').getAttribute('href');
  await contentField(page).fill(CONTENT);
  await chooseEyes(page, 'Rounded', 'Circle');
  await openAccordion(page, 'Colors');
  await pupilGroup(page).getByRole('radio', { name: 'Plum #4b2a4f' }).check();

  await page.goto(new URL(stylesheet!, page.url()).href);
  await page.goBack();

  expect(await page.evaluate(() => (window as unknown as { __restored: boolean }).__restored)).toBe(
    false,
  );
  await expect(contentField(page)).toHaveValue('');
  await expectDefaultEyes(page);
});
