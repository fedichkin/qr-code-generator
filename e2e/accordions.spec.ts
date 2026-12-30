/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { accordionHeader, openAccordion, type AccordionName } from './support/accordion';
import { previewMarkup } from './support/download';
import { chooseShape, showCurrent } from './support/dot-shape';
import { applyHex, colorGroup, hexField, hexSlot, FORMAT } from './support/readability';

/*
 * c3-redesign spec §5 AC-03, AC-04 (ADR-0002, ADR-0007): one open accordion, live summaries, a
 * pressed header that stays under the finger, and a closed panel that keeps what was typed.
 */

const CONTENT = 'https://example.com';

const open = (page: Page) =>
  Promise.all(
    (['Colors', 'Shapes'] as const).map((name) =>
      accordionHeader(page, name).getAttribute('aria-expanded'),
    ),
  );

/** The colors really painted in the three dots of the «Colors» header. */
const dots = (page: Page) =>
  accordionHeader(page, 'Colors')
    .locator('[data-color]')
    .evaluateAll((els) => els.map((el) => getComputedStyle(el).backgroundColor));

for (const viewport of [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 1280, height: 800 },
]) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test('a pressed header moves by no more than 1 px, whichever panel opens or closes (AC-03)', async ({
      page,
    }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      const top = (name: AccordionName) =>
        accordionHeader(page, name).evaluate((b) => b.getBoundingClientRect().top);
      const presses: [AccordionName, [string, string]][] = [
        ['Shapes', ['false', 'true']],
        ['Colors', ['true', 'false']],
        ['Colors', ['false', 'false']],
        ['Shapes', ['false', 'true']],
        ['Shapes', ['false', 'false']],
        ['Colors', ['true', 'false']],
        ['Shapes', ['false', 'true']],
      ];
      for (const [i, [name, expected]] of presses.entries()) {
        await accordionHeader(page, name).scrollIntoViewIfNeeded();
        const before = await top(name);
        await accordionHeader(page, name).click();
        expect(await open(page), `press ${i + 1}`).toEqual(expected);
        const moved = Math.abs((await top(name)) - before);
        // On a tall screen the page can end up too short to hold the header: then it has scrolled as
        // far as it goes, to its very top (task T16, edge cases). A phone always has the room.
        const atLimit = viewport.width >= 768 && (await page.evaluate(() => scrollY)) === 0;
        if (!atLimit) expect(moved, `press ${i + 1}: ${name}`).toBeLessThanOrEqual(1);
      }
    });

    test('a header is 58 px high with its longest summary', async ({ page }) => {
      await page.goto('./');
      await openAccordion(page, 'Shapes');
      for (const group of ['Dot shape', 'Frame shape', 'Pupil shape']) {
        await page
          .getByRole('group', { name: group })
          .getByRole('radio', { name: 'Rounded' })
          .check();
      }
      for (const name of ['Colors', 'Shapes'] as const) {
        const box = await accordionHeader(page, name).boundingBox();
        expect(box!.height, name).toBe(58);
      }
    });
  });
}

test('the summaries follow every applied change (AC-03)', async ({ page }) => {
  await page.goto('./');
  await showCurrent(page, CONTENT);
  expect(await dots(page)).toEqual(['rgb(0, 0, 0)', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)']);

  await colorGroup(page, 'Module color').getByRole('radio', { name: 'Burgundy #7a1f2b' }).check();
  expect(await dots(page)).toEqual(['rgb(122, 31, 43)', 'rgb(255, 255, 255)', 'rgb(122, 31, 43)']);
  await applyHex(page, 'Pupil color', '#123456');
  await expect(accordionHeader(page, 'Colors')).toHaveAccessibleName(
    'Colors Burgundy, White, #123456',
  );

  await chooseShape(page, 'Circle');
  await expect(accordionHeader(page, 'Shapes')).toHaveAccessibleName(
    'Shapes Circle · Square · Square',
  );
  await page.reload();
  expect(await open(page)).toEqual(['true', 'false']);
});

test('closing «Colors» loses neither «12345g» nor its explanation (AC-04)', async ({ page }) => {
  await page.goto('./');
  await showCurrent(page, CONTENT);
  const before = await previewMarkup(page);
  await applyHex(page, 'Module color', '12345g');
  await expect(await hexSlot(page, 'Module color')).toHaveText(FORMAT);

  await openAccordion(page, 'Shapes');
  await expect(page.getByText(FORMAT)).toBeHidden();
  await openAccordion(page, 'Colors');

  await expect(hexField(page, 'Module color')).toHaveValue('12345g');
  await expect(await hexSlot(page, 'Module color')).toHaveText(FORMAT);
  expect(await previewMarkup(page)).toBe(before);
  expect(await dots(page)).toEqual(['rgb(0, 0, 0)', 'rgb(255, 255, 255)', 'rgb(0, 0, 0)']);
});
