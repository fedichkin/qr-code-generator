/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { TOO_LONG } from './support/content';
import { showCurrent } from './support/dot-shape';
import {
  bar,
  barPng,
  barThumbnail,
  expectBar,
  expectCodeInSight,
  scrollSquareBottomTo,
} from './support/preview-bar';
import { applyHex, hexField } from './support/readability';

/*
 * c3-redesign spec §5 AC-07, AC-10, AC-11: the bar in every state of the preview. Its PNG has the
 * card's reason, its thumbnail the card's code.
 */

const field = (page: Page) => page.getByRole('textbox', { name: 'Text or link' });
const pngOfCard = (page: Page) => page.getByRole('button', { name: 'Download PNG', exact: true });

/** WCAG 1.4.12, as in preview-bar-a11y.spec.ts. */
const TEXT_SPACING = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important;
  word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }`;

test.use({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true });

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

async function expectReasonOfTheCard(page: Page) {
  await expect(barPng(page)).toHaveAttribute('aria-disabled', 'true');
  await expect(pngOfCard(page)).toHaveAttribute('aria-disabled', 'true');
  const statusId = await pngOfCard(page).getAttribute('aria-describedby');
  const reason = await page.locator(`[id="${statusId}"]`).textContent();
  expect(reason).not.toBe('');
  await expect(bar(page).getByText(reason!, { exact: true })).toBeInViewport();
}

test('example code: its ribbon on the thumbnail and the card’s reason under PNG', async ({
  page,
}) => {
  await scrollSquareBottomTo(page, -100);
  await expectBar(page, 'shown');
  await expect(barThumbnail(page)).toContainText('Example');
  await expectCodeInSight(page, 'example');
  await expectReasonOfTheCard(page);
});

test('outdated code: its ribbon, the last valid code and the card’s reason', async ({ page }) => {
  await showCurrent(page, 'https://example.com');
  await field(page).fill(TOO_LONG);
  await field(page).blur();
  await scrollSquareBottomTo(page, -100);
  await expect(barThumbnail(page)).toContainText('Outdated');
  await expectCodeInSight(page, 'outdated');
  await expectReasonOfTheCard(page);
});

test('no code: «No code» on the thumbnail and the card’s reason', async ({ page }) => {
  await field(page).fill(TOO_LONG);
  await field(page).blur();
  await scrollSquareBottomTo(page, -100);
  await expectBar(page, 'shown');
  await expect(bar(page).getByText('No code')).toBeInViewport();
  await expectReasonOfTheCard(page);
});

test('a refused color changes neither the thumbnail nor the preview (AC-10)', async ({ page }) => {
  await showCurrent(page, 'https://example.com');
  await field(page).blur();
  await scrollSquareBottomTo(page, -100);
  await expectBar(page, 'shown');
  const before = await barThumbnail(page).innerHTML();
  for (const [group, refused] of [
    ['Module color', '12345g'],
    ['Module color', '#ffffff'],
    ['Background color', '#000000'],
    ['Pupil color', '#ffffff'],
  ] as const) {
    await applyHex(page, group, refused);
    await hexField(page, group).blur();
    await expectBar(page, 'shown');
    expect(await barThumbnail(page).innerHTML(), `${group} ${refused}`).toBe(before);
    await expectCodeInSight(page, `${group} ${refused}`);
  }
});

test('PNG pressed in the bar and in the card at once makes one file (AC-07)', async ({ page }) => {
  await showCurrent(page, 'https://example.com');
  await field(page).blur();
  await scrollSquareBottomTo(page, -100);
  await expectBar(page, 'shown');
  const files: string[] = [];
  page.on('download', (file) => files.push(file.suggestedFilename()));

  await page.evaluate(() => {
    const inBar = [...document.querySelectorAll<HTMLElement>('[data-preview-bar] button')].find(
      (button) => button.textContent === 'PNG',
    )!;
    inBar.click();
    inBar.click();
    document.querySelector<HTMLElement>('[aria-label="Download PNG"]')!.click();
  });
  await expect(bar(page).getByText('PNG download started.')).toBeVisible();
  await page.waitForTimeout(500);
  expect(files).toEqual(['qr-code.png']);
});

/* Every status whole, in the font spacing a visitor may set (WCAG 1.4.12, review H5). */
for (const width of [320, 360, 390]) {
  for (const spacing of [false, true]) {
    test.describe(`${width}px${spacing ? ' with WCAG 1.4.12 text spacing' : ''}`, () => {
      // The override is injected as a <style> tag, which the page's CSP would refuse.
      test.use({ viewport: { width, height: 640 }, bypassCSP: spacing });

      test('no status text is cut off by the bar (AC-07)', async ({ page }) => {
        if (spacing) await page.addStyleTag({ content: TEXT_SPACING });
        const status = bar(page).locator('p').last();
        const expectWhole = async (text: RegExp) => {
          await scrollSquareBottomTo(page, -100);
          await expectBar(page, 'shown');
          await expect(status).toHaveText(text);
          const over = await status.evaluate((p) => {
            const lines = document.createRange();
            lines.selectNodeContents(p);
            const frame = p.closest('[data-preview-bar] > div')!.getBoundingClientRect();
            return lines.getBoundingClientRect().bottom - frame.bottom;
          });
          expect(over, `${text}`).toBeLessThanOrEqual(0);
        };
        await expectWhole(/^Type some text first/);
        await field(page).fill(TOO_LONG);
        await field(page).blur();
        await expectWhole(/^Shorten the text/);
        await showCurrent(page, 'https://example.com');
        await field(page).blur();
        await scrollSquareBottomTo(page, -100);
        await barPng(page).tap();
        await expectWhole(/^PNG download started/);
        await page.evaluate(() => {
          HTMLCanvasElement.prototype.toBlob = (done) => done(null);
        });
        await barPng(page).tap();
        await expectWhole(/^Couldn't create the PNG/);
      });
    });
  }
}
