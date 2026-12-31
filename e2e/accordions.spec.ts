/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { accordionHeader, openAccordion, type AccordionName } from './support/accordion';
import { previewMarkup } from './support/download';
import { chooseShape, showCurrent } from './support/dot-shape';
import {
  applyHex,
  colorGroup,
  hexField,
  hexSlot,
  FORMAT,
  PUPIL_BACKGROUND,
  SAME_COLORS,
} from './support/readability';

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
  { width: 1440, height: 900 },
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
        // The spec's one exception: more went away above the header than the page was scrolled.
        const atTop = (await top(name)) < before && (await page.evaluate(() => scrollY)) === 0;
        if (!atTop) expect(moved, `press ${i + 1}: ${name}`).toBeLessThanOrEqual(1);
      }
    });

    for (const name of ['Colors', 'Shapes'] as const) {
      for (const place of ['bottom', 'middle', 'top'] as const) {
        test(`«${name}» pressed at the ${place} of the screen stays there, opening and closing (AC-03)`, async ({
          page,
        }) => {
          await page.goto('./');
          await showCurrent(page, CONTENT);
          const header = accordionHeader(page, name);
          const top = () => header.evaluate((b) => b.getBoundingClientRect().top);
          for (const press of [1, 2, 3]) {
            await header.evaluate((b, at) => {
              const space = document.documentElement.clientHeight - b.clientHeight;
              const to = { bottom: space - 4, middle: space / 2, top: 8 }[at];
              scrollBy({ top: b.getBoundingClientRect().top - to, behavior: 'instant' });
            }, place);
            const before = await top();
            await header.evaluate((b: HTMLElement) => b.click());
            const after = await top();
            const atTop = after < before && (await page.evaluate(() => scrollY)) === 0;
            if (!atTop) {
              expect(Math.abs(after - before), `press ${press}`).toBeLessThanOrEqual(1);
            }
          }
        });
      }
    }

    test('the room kept under a closed panel goes away, unseen, on the way up (AC-03)', async ({
      page,
    }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      const pageHeight = () => page.evaluate(() => document.documentElement.scrollHeight);
      const header = accordionHeader(page, 'Colors');
      await header.click();
      await page.evaluate(() => scrollTo(0, 0));
      // The room goes with the scroll event, in the next frame.
      await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r))));
      const closed = await pageHeight();
      await header.click();
      await header.evaluate((b) => scrollBy(0, b.getBoundingClientRect().top - 8));
      await header.click();
      expect(await pageHeight()).toBeGreaterThanOrEqual(closed);
      for (let i = 0; i < 30; i++) {
        const top = await header.evaluate((b) => b.getBoundingClientRect().top);
        const y = await page.evaluate(() => scrollY);
        await page.evaluate(() => scrollBy(0, -40));
        await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => setTimeout(r))));
        const by = y - (await page.evaluate(() => scrollY));
        const now = await header.evaluate((b) => b.getBoundingClientRect().top);
        expect(Math.abs(now - top - by)).toBeLessThanOrEqual(1);
      }
      expect(await pageHeight()).toBe(closed);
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

/* The room a closed panel leaves under the page is still there at the next press (review G1). */
for (const viewport of [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 412, height: 915 },
]) {
  test.describe(`phone ${viewport.width}×${viewport.height}, touch`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    /** A tap where the header is now: `locator.tap` would scroll, and so give the room back. */
    async function touch(page: Page, name: AccordionName) {
      const box = (await accordionHeader(page, name).boundingBox())!;
      await page.touchscreen.tap(box.x + 60, box.y + box.height / 2);
    }

    test.beforeEach(async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      await accordionHeader(page, 'Colors').evaluate((b) =>
        scrollBy({ top: b.getBoundingClientRect().top - 100, behavior: 'instant' }),
      );
      await touch(page, 'Colors');
      await expect(accordionHeader(page, 'Colors')).toHaveAttribute('aria-expanded', 'false');
      await touch(page, 'Colors');
      await expect(accordionHeader(page, 'Colors')).toHaveAttribute('aria-expanded', 'true');
    });

    test('«Shapes» stays under the finger after «Colors» was closed and opened (AC-03)', async ({
      page,
    }) => {
      const shapes = accordionHeader(page, 'Shapes');
      // Only as far as needed: scrolling down keeps the room.
      await shapes.evaluate((b) =>
        scrollBy({
          top: Math.max(0, b.getBoundingClientRect().bottom - innerHeight + 4),
          behavior: 'instant',
        }),
      );
      const top = () => shapes.evaluate((b) => b.getBoundingClientRect().top);
      const before = await top();
      await touch(page, 'Shapes');
      await expect(shapes).toHaveAttribute('aria-expanded', 'true');
      expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0);
      expect(Math.abs((await top()) - before)).toBeLessThanOrEqual(1);
    });

    test('no empty room stays under the page once the panel is open again (AC-03)', async ({
      page,
    }) => {
      const room = await page.evaluate(() =>
        document.documentElement.style.getPropertyValue('--scroll-anchor-room'),
      );
      expect(parseFloat(room) || 0).toBe(0);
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

test('a color that would match the background changes no dot of the summary (AC-10)', async ({
  page,
}) => {
  await page.goto('./');
  await showCurrent(page, CONTENT);
  const before = await dots(page);
  for (const [group, refused, reason] of [
    ['Module color', '#ffffff', SAME_COLORS],
    ['Background color', '#000000', SAME_COLORS],
    ['Pupil color', '#ffffff', PUPIL_BACKGROUND],
  ] as const) {
    await applyHex(page, group, refused);
    await expect(await hexSlot(page, group)).toHaveText(reason);
    expect(await dots(page), `${group} ${refused}`).toEqual(before);
    await expect(accordionHeader(page, 'Colors')).toHaveAccessibleName(
      'Colors Black, White, Same as module color',
    );
  }
});
