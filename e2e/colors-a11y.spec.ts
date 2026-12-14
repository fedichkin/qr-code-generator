/// <reference lib="dom" />
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/*
 * qr-colors spec §5 AC-09, AC-10 + §6 «Телефон», «Стабільність розкладки», «Доступність»
 * (screens.md SCR-01). Against the production build.
 */

const CONTENT = 'https://example.com';
const FORMAT = 'Enter 3 or 6 hex digits, with or without #, like #ff6633.';
const SAME = 'Module and background colors must be different.';
type Group = 'Module color' | 'Background color' | 'Pupil color';

const MODULE_SWATCHES = [
  'Black #000000',
  'Espresso #2a1e16',
  'Burgundy #7a1f2b',
  'Rust #9a3b12',
  'Olive #4a5a1c',
  'Plum #4b2a4f',
];
const BACKGROUND_SWATCHES = [
  'White #ffffff',
  'Cream #fff6dc',
  'Peach #fde8d7',
  'Apricot #fcd5b5',
  'Blush #fbe1e1',
  'Sage #e3eedb',
];

function contentField(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

function group(page: Page, name: Group) {
  return page.getByRole('group', { name, exact: true });
}

function radio(page: Page, name: Group, swatch: string) {
  return group(page, name).getByRole('radio', { name: swatch, exact: true });
}

function hexField(page: Page, name: Group) {
  return group(page, name).getByRole('textbox', { name: 'Hex code' });
}

async function slot(page: Page, name: Group) {
  return page.locator(`[id="${await hexField(page, name).getAttribute('aria-describedby')}"]`);
}

function preview(page: Page) {
  return page.getByRole('img', { name: 'QR code for your text', exact: true });
}

async function previewFills(page: Page) {
  return preview(page)
    .locator('svg > [fill]')
    .evaluateAll((elements) => [...new Set(elements.map((el) => el.getAttribute('fill')))]);
}

/** The preview's area of the page shell (`grid-area: preview`): its position and its box. */
async function previewArea(page: Page) {
  return preview(page).evaluate((img) => {
    let node: Element | null = img;
    while (node && getComputedStyle(node).gridRowStart !== 'preview') node = node.parentElement;
    if (!node) throw new Error('no element with grid-area: preview');
    const { top, bottom, left, right } = node.getBoundingClientRect();
    return { position: getComputedStyle(node).position, top, bottom, left, right };
  });
}

async function typeColour(page: Page, name: Group, code: string) {
  await hexField(page, name).fill(code);
  await hexField(page, name).press('Enter');
}

async function showCurrent(page: Page) {
  await page.goto('./');
  await contentField(page).fill(CONTENT);
  await expect(preview(page)).toBeVisible();
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
]) {
  test.describe(`AC-09: phone ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    test('the whole code stays on screen after every tap on a swatch, Reset colors and Swap colors', async ({
      page,
    }) => {
      await showCurrent(page);
      await contentField(page).blur();
      const targets = [
        ...MODULE_SWATCHES.map((name) => radio(page, 'Module color', name)),
        ...BACKGROUND_SWATCHES.map((name) => radio(page, 'Background color', name)),
        page.getByRole('button', { name: 'Reset colors' }),
        page.getByRole('button', { name: 'Swap colors' }),
      ];

      for (const target of targets) {
        await target.scrollIntoViewIfNeeded();
        await target.tap();
        const label = (await target.getAttribute('value')) ?? (await target.textContent());
        const box = await preview(page).boundingBox();
        expect(box, `${label}`).not.toBeNull();
        expect(box!.y, `${label}: top`).toBeGreaterThanOrEqual(0);
        expect(box!.x, `${label}: left`).toBeGreaterThanOrEqual(0);
        expect(box!.y + box!.height, `${label}: bottom`).toBeLessThanOrEqual(viewport.height);
        expect(box!.x + box!.width, `${label}: right`).toBeLessThanOrEqual(viewport.width);
      }
      // The taps did apply: the last action swapped the standard pair (Reset came just before).
      expect(await previewFills(page)).toEqual(['#000000', '#ffffff']);
    });

    test('the preview stops being sticky while a hex field has focus, and sticks again after', async ({
      page,
    }) => {
      await showCurrent(page);
      await contentField(page).blur();
      expect((await previewArea(page)).position).toBe('sticky');

      for (const name of ['Module color', 'Background color'] as const) {
        await hexField(page, name).focus();
        expect((await previewArea(page)).position, `${name}: focused`).toBe('static');
        await hexField(page, name).blur();
        await page.evaluate(() => window.scrollTo(0, document.scrollingElement!.scrollHeight));

        const area = await previewArea(page);
        expect(area.position, `${name}: after blur`).toBe('sticky');
        expect(area.top, `${name}: top`).toBeGreaterThanOrEqual(0);
        expect(area.left, `${name}: left`).toBeGreaterThanOrEqual(0);
        expect(area.bottom, `${name}: bottom`).toBeLessThanOrEqual(viewport.height);
        expect(area.right, `${name}: right`).toBeLessThanOrEqual(viewport.width);
      }
    });

    test('the hex field does not zoom the page and has no autocorrection', async ({ page }) => {
      await showCurrent(page);
      for (const name of ['Module color', 'Background color'] as const) {
        const field = hexField(page, name);
        const fontSize = await field.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
        expect(fontSize).toBeGreaterThanOrEqual(16);
        await expect(field).toHaveAttribute('autocapitalize', 'off');
        await expect(field).toHaveAttribute('autocorrect', 'off');
        await expect(field).toHaveAttribute('spellcheck', 'false');
        await expect(field).toHaveAttribute('autocomplete', 'off');
      }
    });
  });
}

test.describe('AC-10: keyboard on a phone-width screen (360×640)', () => {
  test.use({ viewport: { width: 360, height: 640 } });

  test('Shift+Tab back from the last control never leaves focus under the sticky preview (WCAG 2.4.11)', async ({
    page,
  }) => {
    await showCurrent(page);
    await page.getByRole('button', { name: 'Download PNG', exact: true }).focus();

    const seen: string[] = [];
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Shift+Tab');
      const focused = await page.evaluate(() => {
        const element = document.activeElement as HTMLElement;
        const img = document.querySelector('[role="img"]');
        let area: Element | null = img;
        while (area && getComputedStyle(area).gridRowStart !== 'preview') area = area.parentElement;
        const box = element.getBoundingClientRect();
        const preview = area!.getBoundingClientRect();
        return {
          name:
            element.getAttribute('aria-label') ??
            element.getAttribute('value') ??
            element.textContent?.trim() ??
            element.tagName,
          afterPreview: !!(
            area!.compareDocumentPosition(element) & Node.DOCUMENT_POSITION_FOLLOWING
          ),
          sticky: getComputedStyle(area!).position === 'sticky',
          box: { top: box.top, bottom: box.bottom },
          preview: { top: preview.top, bottom: preview.bottom },
        };
      });
      if (!focused.afterPreview) break;
      seen.push(focused.name);
      if (!focused.sticky) continue;
      expect(focused.box.top, `${focused.name}: below the preview`).toBeGreaterThanOrEqual(
        focused.preview.bottom,
      );
      expect(focused.box.bottom, `${focused.name}: on screen`).toBeLessThanOrEqual(640);
    }
    // The walk really went through the colour settings up to the first module swatch.
    expect(seen).toContain('Reset colors');
    expect(seen).toContain('#000000');
  });
});

test.describe('AC-10: keyboard and screen reader', () => {
  test('Tab enters the module group on the checked swatch; arrows choose and redraw', async ({
    page,
  }) => {
    await showCurrent(page);
    await expect(group(page, 'Module color')).toBeVisible();

    await contentField(page).press('Tab');
    await expect(radio(page, 'Module color', 'Black #000000')).toBeFocused();
    await expect(radio(page, 'Module color', 'Black #000000')).toBeChecked();

    await page.keyboard.press('ArrowRight');
    await expect(radio(page, 'Module color', 'Espresso #2a1e16')).toBeFocused();
    await expect(radio(page, 'Module color', 'Espresso #2a1e16')).toBeChecked();
    expect(await previewFills(page)).toEqual(['#ffffff', '#2a1e16']);
    await expect(hexField(page, 'Module color')).toHaveValue('#2a1e16');
  });

  test('with a custom color Tab enters on the first swatch, and Space chooses it', async ({
    page,
  }) => {
    await showCurrent(page);
    await typeColour(page, 'Module color', '#ff6b35');
    await expect(group(page, 'Module color').getByRole('radio', { checked: true })).toHaveCount(0);

    await contentField(page).focus();
    await page.keyboard.press('Tab');
    await expect(radio(page, 'Module color', 'Black #000000')).toBeFocused();
    await expect(radio(page, 'Module color', 'Black #000000')).not.toBeChecked();

    await page.keyboard.press('Space');
    await expect(radio(page, 'Module color', 'Black #000000')).toBeChecked();
    expect(await previewFills(page)).toEqual(['#ffffff', '#000000']);
  });

  test('an arrow onto a swatch equal to the other color focuses it, keeps the applied one checked and explains politely', async ({
    page,
  }) => {
    await showCurrent(page);
    await radio(page, 'Background color', 'Cream #fff6dc').check();
    await typeColour(page, 'Module color', '#ffffff');
    await expect(hexField(page, 'Module color')).toHaveValue('#ffffff');

    await radio(page, 'Background color', 'Cream #fff6dc').focus();
    await page.keyboard.press('ArrowLeft');

    await expect(radio(page, 'Background color', 'White #ffffff')).toBeFocused();
    await expect(radio(page, 'Background color', 'Cream #fff6dc')).toBeChecked();
    await expect(radio(page, 'Background color', 'White #ffffff')).not.toBeChecked();
    const pairSlot = await slot(page, 'Background color');
    await expect(pairSlot).toHaveText(SAME);
    await expect(pairSlot).toHaveAttribute('aria-live', 'polite');
    expect(await previewFills(page)).toEqual(['#fff6dc', '#ffffff']);
  });

  test('Tab goes swatches → picker → hex code per group, then Reset colors, Swap colors, the Dot shape and Corner eyes groups', async ({
    page,
  }) => {
    await showCurrent(page);
    await contentField(page).press('Tab');
    const order = [
      radio(page, 'Module color', 'Black #000000'),
      group(page, 'Module color').getByLabel('Pick module color'),
      hexField(page, 'Module color'),
      radio(page, 'Background color', 'White #ffffff'),
      group(page, 'Background color').getByLabel('Pick background color'),
      hexField(page, 'Background color'),
      // eye-style: the Pupil color group follows; Tab enters it on «Same as module color».
      group(page, 'Pupil color').getByRole('radio', { name: /^Same as module color/ }),
      group(page, 'Pupil color').getByLabel('Pick pupil color'),
      group(page, 'Pupil color').getByRole('textbox', { name: 'Hex code' }),
      page.getByRole('button', { name: 'Reset colors' }),
      page.getByRole('button', { name: 'Swap colors' }),
      // dot-shape: the Dot shape group follows Colors; Tab enters it on the checked shape.
      page.getByRole('group', { name: 'Dot shape' }).getByRole('radio', { name: 'Square' }),
      // eye-style: then the Frame shape and Pupil shape groups, each entered on its checked shape.
      page.getByRole('group', { name: 'Frame shape' }).getByRole('radio', { name: 'Square' }),
      page.getByRole('group', { name: 'Pupil shape' }).getByRole('radio', { name: 'Square' }),
      page.getByRole('button', { name: 'Download SVG' }),
    ];
    for (const [i, control] of order.entries()) {
      if (i > 0) await page.keyboard.press('Tab');
      await expect(control).toBeFocused();
    }
  });
});

test.describe('axe', () => {
  for (const [state, reach] of [
    ['default', async () => {}],
    ['validation · invalid-hex', async (page: Page) => typeColour(page, 'Module color', 'orange')],
    ['error · same-colors', async (page: Page) => typeColour(page, 'Background color', '#000000')],
  ] as const) {
    test(`finds no serious or critical violation in ${state}`, async ({ page }) => {
      await showCurrent(page);
      await reach(page);
      if (state !== 'default') {
        const name = state.includes('invalid') ? 'Module color' : 'Background color';
        await expect(await slot(page, name)).toHaveText(state.includes('invalid') ? FORMAT : SAME);
      }

      const { violations } = await new AxeBuilder({ page }).analyze();

      expect(
        violations
          .filter((v) => v.impact === 'serious' || v.impact === 'critical')
          .map((v) => `${v.impact} ${v.id}: ${v.help}`),
      ).toEqual([]);
    });
  }
});

for (const viewport of [
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
]) {
  test.describe(`CLS at ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test('CLS = 0 as explanations come and go, and on Reset colors and Swap colors', async ({
      page,
    }) => {
      await showCurrent(page);
      await page.evaluate(() => {
        const w = window as unknown as { __cls: number };
        w.__cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as { value: number }[]) {
            w.__cls += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: false });
      });

      await typeColour(page, 'Module color', 'orange');
      await expect(await slot(page, 'Module color')).toHaveText(FORMAT);
      await typeColour(page, 'Module color', '#2a1e16');
      await expect(await slot(page, 'Module color')).toHaveText('');
      await typeColour(page, 'Background color', '#2a1e16');
      await expect(await slot(page, 'Background color')).toHaveText(SAME);
      await page.getByRole('button', { name: 'Swap colors' }).click();
      await expect(await slot(page, 'Background color')).toHaveText('');
      await page.getByRole('button', { name: 'Reset colors' }).click();
      await expect(hexField(page, 'Module color')).toHaveValue('#000000');

      await page.evaluate(
        () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50))),
      );
      expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBe(0);
    });
  });
}
