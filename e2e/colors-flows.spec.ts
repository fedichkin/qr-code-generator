/// <reference lib="dom" />
import { devices, expect, test, type Locator, type Page } from '@playwright/test';
import { download, pixelColours } from './support/download';

/*
 * qr-colors spec §5 AC-02, AC-05 + sad §6 Critical flows 2–3, ADR-0002: finishing input before a
 * download, and the system color picker driven by synthetic events (Playwright cannot drive the
 * native picker panel). Against the production build.
 */

const CONTENT = 'https://example.com';
const SAME = 'Module and background colors must be different.';
type Group = 'Module color' | 'Background color';

function group(page: Page, name: Group) {
  return page.getByRole('group', { name, exact: true });
}

function hexField(page: Page, name: Group) {
  return group(page, name).getByRole('textbox', { name: 'Hex code' });
}

function picker(page: Page, name: Group) {
  return group(page, name).getByLabel(
    name === 'Module color' ? 'Pick module color' : 'Pick background color',
  );
}

async function slot(page: Page, name: Group) {
  return page.locator(`[id="${await hexField(page, name).getAttribute('aria-describedby')}"]`);
}

/** Distinct fills of the preview SVG, in markup order: background rect first, then module paths. */
async function previewFills(page: Page) {
  return page
    .getByRole('img')
    .locator('svg > [fill]')
    .evaluateAll((elements) => [
      ...new Set(elements.map((el) => `${el.tagName} ${el.getAttribute('fill')}`)),
    ]);
}

/**
 * Sets a native `<input type="color">` value and fires `input` (dragging) or `change` (the pick is
 * finished). The native setter makes React's value tracker see the change.
 */
async function firePicker(locator: Locator, value: string, type: 'input' | 'change') {
  await locator.evaluate(
    (element, [value, type]) => {
      const input = element as HTMLInputElement;
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, value);
      input.dispatchEvent(new Event(type!, { bubbles: true }));
    },
    [value, type] as const,
  );
}

async function showCurrent(page: Page) {
  await page.goto('./');
  await page.getByRole('textbox', { name: 'Text or link' }).fill(CONTENT);
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
}

test.describe('AC-02: finishing input in the hex field', () => {
  test('"FF6B35" + Enter applies #ff6b35', async ({ page }) => {
    await showCurrent(page);
    await hexField(page, 'Module color').fill('FF6B35');
    await hexField(page, 'Module color').press('Enter');
    await expect(hexField(page, 'Module color')).toHaveValue('#ff6b35');
    expect(await previewFills(page)).toEqual(['rect #ffffff', 'path #ff6b35']);
  });

  test('"#f63" + Tab applies #ff6633', async ({ page }) => {
    await showCurrent(page);
    await hexField(page, 'Module color').fill('#f63');
    await hexField(page, 'Module color').press('Tab');
    await expect(hexField(page, 'Module color')).toHaveValue('#ff6633');
    expect(await previewFills(page)).toEqual(['rect #ffffff', 'path #ff6633']);
  });

  test('a pasted " #ff6b35 " applies without its whitespace', async ({ page }) => {
    await showCurrent(page);
    await hexField(page, 'Background color').click();
    await page.keyboard.press('ControlOrMeta+a');
    await page.keyboard.insertText(' #fde8d7 ');
    await hexField(page, 'Background color').press('Enter');
    await expect(hexField(page, 'Background color')).toHaveValue('#fde8d7');
    expect(await previewFills(page)).toEqual(['rect #fde8d7', 'path #000000']);
  });

  test('a blank field + Enter silently shows the applied code again', async ({ page }) => {
    await showCurrent(page);
    await hexField(page, 'Module color').fill('   ');
    await hexField(page, 'Module color').press('Enter');
    await expect(hexField(page, 'Module color')).toHaveValue('#000000');
    await expect(await slot(page, 'Module color')).toHaveText('');
  });
});

test.describe('AC-02 / ADR-0002: a typed code is applied before the PNG download', () => {
  test('click on Download PNG without Enter', async ({ page }) => {
    await showCurrent(page);
    await hexField(page, 'Module color').fill('ff6b35');

    const { bytes } = await download(page, 'PNG', 'click');

    expect([...pixelColours(bytes)].sort()).toEqual(['#ff6b35ff', '#ffffffff']);
    await expect(hexField(page, 'Module color')).toHaveValue('#ff6b35');
  });

  test.describe('on a touch screen', () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { defaultBrowserType, ...pixel7 } = devices['Pixel 7'];
    test.use(pixel7);

    test('tap on Download PNG without Enter', async ({ page }) => {
      await showCurrent(page);
      await hexField(page, 'Module color').fill('ff6b35');

      const { bytes } = await download(page, 'PNG', 'tap');

      expect([...pixelColours(bytes)].sort()).toEqual(['#ff6b35ff', '#ffffffff']);
    });
  });
});

test('AC-02: dragging in the picker — preview and hex field follow the newest color', async ({
  page,
}) => {
  await showCurrent(page);
  for (const colour of ['#102030', '#405060', '#708090', '#a0b0c0']) {
    await firePicker(picker(page, 'Module color'), colour, 'input');
    await expect(hexField(page, 'Module color')).toHaveValue(colour);
    expect(await previewFills(page)).toEqual(['rect #ffffff', `path ${colour}`]);
  }
});

test.describe('AC-05: the pair never becomes equal', () => {
  async function espressoModules(page: Page) {
    await showCurrent(page);
    await group(page, 'Module color').getByRole('radio', { name: 'Espresso #2a1e16' }).check();
    await expect(hexField(page, 'Module color')).toHaveValue('#2a1e16');
  }

  test('a passing match while dragging is skipped silently; a finished pick on it is explained', async ({
    page,
  }) => {
    await espressoModules(page);
    const before = await previewFills(page);

    await firePicker(picker(page, 'Background color'), '#2a1e16', 'input');
    expect(await previewFills(page)).toEqual(before);
    await expect(await slot(page, 'Background color')).toHaveText('');

    await firePicker(picker(page, 'Background color'), '#2a1e16', 'change');
    await expect(await slot(page, 'Background color')).toHaveText(SAME);
    await expect(picker(page, 'Background color')).toHaveValue('#ffffff');
    expect(await previewFills(page)).toEqual(before);
  });

  test('a passing match, then a finished pick on another color, applies it without an explanation', async ({
    page,
  }) => {
    await espressoModules(page);
    await firePicker(picker(page, 'Background color'), '#2a1e16', 'input');
    await firePicker(picker(page, 'Background color'), '#e3eedb', 'input');
    await firePicker(picker(page, 'Background color'), '#e3eedb', 'change');
    await expect(await slot(page, 'Background color')).toHaveText('');
    expect(await previewFills(page)).toEqual(['rect #e3eedb', 'path #2a1e16']);
  });

  test('"#2A1E16" typed for the background is explained, kept, and both files keep the old pair (AC-08)', async ({
    page,
  }) => {
    await espressoModules(page);
    await hexField(page, 'Background color').fill('#2A1E16');
    await hexField(page, 'Background color').press('Enter');

    await expect(await slot(page, 'Background color')).toHaveText(SAME);
    await expect(hexField(page, 'Background color')).toHaveValue('#2A1E16');
    await expect(hexField(page, 'Background color')).not.toHaveAttribute('aria-invalid');

    const svg = (await download(page, 'SVG')).bytes.toString('utf8');
    expect(svg).toContain('fill="#ffffff"');
    expect(svg).toContain('fill="#2a1e16"');
    expect(new Set(svg.match(/fill="#[0-9a-f]{6}"/g))).toEqual(
      new Set(['fill="#ffffff"', 'fill="#2a1e16"']),
    );

    const png = (await download(page, 'PNG')).bytes;
    expect([...pixelColours(png)].sort()).toEqual(['#2a1e16ff', '#ffffffff']);
  });
});
