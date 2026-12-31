import { expect, test, type Page } from '@playwright/test';
import { TOO_LONG } from './support/content';
import { decodePreview } from './support/decode';

// SCR-01 transitions in real Chromium against the production build (screens.md, ADR-0005).
const TOO_LONG_TEXT = 'Text is too long for a QR code. Shorten it to update the code.';
const NAME = {
  current: 'QR code for your text',
  demo: 'Example QR code',
  stale: 'Outdated QR code',
  none: 'No QR code',
} as const;

function field(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

function preview(page: Page, state: keyof typeof NAME) {
  return page.getByRole('img', { name: NAME[state], exact: true });
}

async function svgOf(page: Page, state: keyof typeof NAME): Promise<string> {
  return preview(page, state)
    .locator('svg')
    .evaluate((svg) => svg.outerHTML);
}

async function expectNoExplanation(page: Page) {
  await expect(page.getByText(TOO_LONG_TEXT)).toHaveCount(0);
  await expect(field(page)).not.toHaveAttribute('aria-invalid', 'true');
}

async function expectExplanation(page: Page) {
  await expect(page.getByText(TOO_LONG_TEXT)).toBeVisible();
  await expect(field(page)).toHaveAttribute('aria-invalid', 'true');
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
});

test('AC-03: a fresh page shows an empty field with a hint and the dimmed example code', async ({
  page,
}) => {
  await expect(field(page)).toHaveValue('');
  await expect(field(page)).toHaveAttribute('placeholder', 'Type or paste text or a link…');
  await expect(preview(page, 'demo')).toBeVisible();
  await expect(preview(page, 'demo')).toContainText('Example');
  await expect(preview(page, 'demo').locator('svg')).toHaveCount(1);
  await expect(preview(page, 'demo').locator('svg').locator('..')).toHaveCSS('opacity', '0.35');
  await expectNoExplanation(page);
});

test('AC-01: every typed character redraws the current code, with no button, reload or band', async ({
  page,
}) => {
  let navigations = 0;
  page.on('framenavigated', () => navigations++);
  const seen = new Set<string>();

  for (const char of 'https://ex.dev') {
    await field(page).press(char === '/' ? 'Slash' : char);
    await expect(preview(page, 'current')).toBeVisible();
    const svg = await svgOf(page, 'current');
    expect(seen.has(svg)).toBe(false);
    seen.add(svg);
  }

  await expect(field(page)).toHaveValue('https://ex.dev');
  await expect(preview(page, 'current')).not.toContainText(/Example|Outdated/);
  await expect(preview(page, 'current').locator('svg').locator('..')).toHaveCSS('opacity', '1');
  // No button redraws the code: the only buttons are the download actions (download-qr), the
  // accordion headers (c3-redesign AC-13) and the color actions (qr-colors).
  await expect(page.getByRole('button')).toHaveText([
    'PNG',
    'SVG',
    /^Colors /,
    'Reset colors',
    'Swap colors',
    /^Shapes /,
  ]);
  expect(navigations).toBe(0);
});

test('AC-02: pasting, deleting a character and editing the middle redraw the code; the square keeps its size', async ({
  page,
}) => {
  await field(page).pressSequentially('https://example.dev');
  const box = await preview(page, 'current').boundingBox();
  let svg = await svgOf(page, 'current');

  const steps: [string, () => Promise<void>][] = [
    ['paste', () => page.keyboard.insertText('/portfolio')],
    ['delete', () => field(page).press('Backspace')],
    [
      'edit the middle',
      async () => {
        await field(page).press('Home');
        for (let i = 0; i < 8; i++) await field(page).press('ArrowRight');
        await page.keyboard.insertText('www.');
      },
    ],
  ];
  for (const [label, step] of steps) {
    await step();
    await expect(preview(page, 'current'), label).toBeVisible();
    const next = await svgOf(page, 'current');
    expect(next, label).not.toBe(svg);
    svg = next;
    expect(await preview(page, 'current').boundingBox(), label).toEqual(box);
  }
  await expect(field(page)).toHaveValue('https://www.example.dev/portfoli');
});

test('AC-04: erasing everything, or leaving only whitespace, returns to the example code with no error', async ({
  page,
}) => {
  await field(page).fill('hello');
  await expect(preview(page, 'current')).toBeVisible();

  await field(page).fill('   \n\t ');
  await expect(preview(page, 'demo')).toBeVisible();
  await expectNoExplanation(page);

  await field(page).fill('hello');
  await field(page).fill('');
  await expect(preview(page, 'demo')).toBeVisible();
  await expectNoExplanation(page);
});

test('AC-05: content that stops fitting dims the last code as outdated, explains it and keeps the text', async ({
  page,
}) => {
  await field(page).fill('https://example.dev');
  const current = await svgOf(page, 'current');
  const box = await preview(page, 'current').boundingBox();
  const slot = page.locator(`[id="${await field(page).getAttribute('aria-describedby')}"]`);
  const slotBox = await slot.boundingBox();

  await field(page).fill(TOO_LONG);

  await expect(preview(page, 'stale')).toBeVisible();
  await expect(preview(page, 'stale')).toContainText('Outdated');
  expect(await svgOf(page, 'stale')).toBe(current);
  await expect(preview(page, 'stale').locator('svg').locator('..')).toHaveCSS('opacity', '0.35');
  await expectExplanation(page);
  expect(await field(page).inputValue()).toHaveLength(TOO_LONG.length);
  expect(await preview(page, 'stale').boundingBox()).toEqual(box);
  expect(await slot.boundingBox()).toEqual(slotBox);
});

test('AC-05b: pasting too-long content into the empty field shows no code at all', async ({
  page,
}) => {
  await field(page).focus();
  await page.keyboard.insertText(TOO_LONG);

  await expect(preview(page, 'none')).toBeVisible();
  await expect(preview(page, 'none')).toContainText('No code');
  await expect(preview(page, 'none').locator('svg')).toHaveCount(0);
  await expectExplanation(page);
  expect(await field(page).inputValue()).toHaveLength(TOO_LONG.length);
});

test('AC-06: shortening outdated content back under the limit shows the current code of the new content', async ({
  page,
}) => {
  await field(page).fill('https://example.dev');
  const old = await svgOf(page, 'current');
  expect((await decodePreview(page, NAME.current))?.text).toBe('https://example.dev');
  await field(page).fill(TOO_LONG);
  await expect(preview(page, 'stale')).toBeVisible();

  await field(page).fill('https://example.dev/new');

  await expect(preview(page, 'current')).toBeVisible();
  expect(await svgOf(page, 'current')).not.toBe(old);
  expect((await decodePreview(page, NAME.current))?.text).toBe(await field(page).inputValue());
  await expectNoExplanation(page);
});

test('AC-06b: shortening from the no-code state shows the current code of the new content', async ({
  page,
}) => {
  await field(page).fill(TOO_LONG);
  await expect(preview(page, 'none')).toBeVisible();

  await field(page).press('End');
  for (let i = 0; i < 2; i++) await field(page).press('Backspace');

  await expect(preview(page, 'current')).toBeVisible();
  const value = await field(page).inputValue();
  expect(value).toBe(TOO_LONG.slice(0, -2));
  expect((await decodePreview(page, NAME.current))?.text).toBe(value);
  await expectNoExplanation(page);
});

test('AC-06c: erasing outdated content forgets the last code — a later too-long paste shows no code', async ({
  page,
}) => {
  await field(page).fill('https://example.dev');
  await field(page).fill(TOO_LONG);
  await expect(preview(page, 'stale')).toBeVisible();

  await field(page).fill('');
  await expect(preview(page, 'demo')).toBeVisible();
  await expectNoExplanation(page);

  await page.keyboard.insertText(TOO_LONG);
  await expect(preview(page, 'none')).toBeVisible();
  await expect(preview(page, 'stale')).toHaveCount(0);
});

test('AC-06c: erasing from the no-code state also returns to the example code', async ({
  page,
}) => {
  await field(page).fill(TOO_LONG);
  await expect(preview(page, 'none')).toBeVisible();

  await field(page).fill('');

  await expect(preview(page, 'demo')).toBeVisible();
  await expectNoExplanation(page);
});
