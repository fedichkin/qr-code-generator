import { expect, test, type Page } from '@playwright/test';
import { TOO_LONG } from './support/content';
import {
  FORMAT,
  PUPIL_BACKGROUND,
  SAME_COLORS,
  TEXT,
  announcer,
  applyHex,
  colorGroup,
  hexField,
  hexSlot,
  recordAnnouncements,
  warningItems,
  warningRegion,
} from './support/readability';

/*
 * readability-warning spec §5 AC-01…AC-03, AC-05…AC-07: the warning appears and goes with the
 * applied colors, in the same update as the preview. Against the production build.
 */

const CONTENT = 'https://example.com';

const field = (page: Page) => page.getByRole('textbox', { name: 'Text or link' });
const preview = (page: Page, name: string) => page.getByRole('img', { name, exact: true });
const downloadButton = (page: Page, format: 'SVG' | 'PNG') =>
  page.getByRole('button', { name: `Download ${format}` });

async function open(page: Page, content = CONTENT) {
  await page.goto('./');
  if (content) await field(page).fill(content);
}

test('AC-01: #fbe1e1 on Cream warns with one reason; Reset colors removes it', async ({ page }) => {
  await open(page);
  await expect(warningRegion(page)).toHaveCount(0);

  await colorGroup(page, 'Background color').getByRole('radio', { name: 'Cream #fff6dc' }).click();
  await expect(warningRegion(page)).toHaveCount(0);
  await applyHex(page, 'Module color', '#fbe1e1');

  await expect(warningItems(page)).toHaveText([TEXT.moduleDarker]);
  expect(await preview(page, 'QR code for your text').innerHTML()).toContain('#fbe1e1');

  await page.getByRole('button', { name: 'Reset colors' }).click();
  await expect(warningRegion(page)).toHaveCount(0);
});

test('AC-02: Swap colors warns about inversion only; swapping back removes it', async ({
  page,
}) => {
  await open(page);

  await page.getByRole('button', { name: 'Swap colors' }).click();
  await expect(warningItems(page)).toHaveText([TEXT.inversion]);

  await page.getByRole('button', { name: 'Swap colors' }).click();
  await expect(warningRegion(page)).toHaveCount(0);
});

test.describe('AC-03: exactly the current reasons, each once', () => {
  test('(а) own pupil #fbe1e1 on white → only the pupil reason', async ({ page }) => {
    await open(page);
    await applyHex(page, 'Pupil color', '#fbe1e1');
    await expect(warningItems(page)).toHaveText([TEXT.pupilDarker]);
  });

  test('(б) Swap colors with own pupil #7a1f2b → inversion and a lighter pupil', async ({
    page,
  }) => {
    await open(page);
    await applyHex(page, 'Pupil color', '#7a1f2b');
    await expect(warningRegion(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Swap colors' }).click();
    await expect(warningItems(page)).toHaveText([TEXT.inversion, TEXT.pupilLighter]);
  });

  test('(в) black on #777777 with a white pupil → only mixed polarity', async ({ page }) => {
    await open(page);
    await applyHex(page, 'Background color', '#777777');
    await expect(warningRegion(page)).toHaveCount(0);
    await applyHex(page, 'Pupil color', '#ffffff');
    await expect(warningItems(page)).toHaveText([TEXT.mixedPupilLighter]);
  });
});

test('AC-05: #fefefe warns and downloads stay available; refused colors leave the banner as it is', async ({
  page,
}) => {
  await open(page);
  await applyHex(page, 'Module color', '#fefefe');
  await expect(warningItems(page)).toHaveText([TEXT.moduleDarker]);
  await expect(downloadButton(page, 'SVG')).not.toHaveAttribute('aria-disabled');
  await expect(downloadButton(page, 'PNG')).not.toHaveAttribute('aria-disabled');
  const banner = await warningRegion(page).innerHTML();

  await applyHex(page, 'Module color', '#ffffff');
  await expect(await hexSlot(page, 'Module color')).toHaveText(SAME_COLORS);
  expect(await warningRegion(page).innerHTML()).toBe(banner);

  await applyHex(page, 'Pupil color', '#ffffff');
  await expect(await hexSlot(page, 'Pupil color')).toHaveText(PUPIL_BACKGROUND);
  expect(await warningRegion(page).innerHTML()).toBe(banner);
});

test('AC-06: an unfinished or invalid hex code changes neither the preview nor the warning', async ({
  page,
}) => {
  await open(page);
  const before = await preview(page, 'QR code for your text').innerHTML();

  await hexField(page, 'Module color').fill('fbe1e1');
  await expect(warningRegion(page)).toHaveCount(0);
  expect(await preview(page, 'QR code for your text').innerHTML()).toBe(before);

  await hexField(page, 'Module color').fill('#fbe1');
  await hexField(page, 'Module color').blur();
  await expect(await hexSlot(page, 'Module color')).toHaveText(FORMAT);
  await expect(warningRegion(page)).toHaveCount(0);
  expect(await preview(page, 'QR code for your text').innerHTML()).toBe(before);
});

test('AC-07: the same warning in every preview state, with no new announcement', async ({
  page,
}) => {
  await open(page);
  await colorGroup(page, 'Background color').getByRole('radio', { name: 'Cream #fff6dc' }).click();
  await applyHex(page, 'Module color', '#fbe1e1');
  await expect(warningItems(page)).toHaveText([TEXT.moduleDarker]);
  const banner = await warningRegion(page).innerHTML();
  const spoken = await announcer(page).textContent();
  const announced = await recordAnnouncements(page);
  const same = async () => expect(await warningRegion(page).innerHTML()).toBe(banner);

  // demo
  await field(page).fill('');
  await expect(preview(page, 'Example QR code')).toBeVisible();
  await same();
  await expect(downloadButton(page, 'SVG')).toHaveAttribute('aria-disabled', 'true');

  // current → stale, with the step-2 explanation
  await field(page).fill(CONTENT);
  await field(page).fill(CONTENT + TOO_LONG);
  await expect(preview(page, 'Outdated QR code')).toBeVisible();
  await expect(page.getByText('Text is too long for a QR code.', { exact: false })).toBeVisible();
  await same();
  await expect(downloadButton(page, 'SVG')).toHaveAttribute('aria-disabled', 'true');

  // back to current
  await field(page).fill(CONTENT);
  await expect(preview(page, 'QR code for your text')).toBeVisible();
  await same();

  // none: too long before any code
  await field(page).fill('');
  await field(page).fill(TOO_LONG);
  await expect(preview(page, 'No QR code')).toBeVisible();
  await same();

  expect(await announced()).toEqual([]);
  await expect(announcer(page)).toHaveText(spoken ?? '');
});
