/// <reference lib="dom" />
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { previewMarkup } from './support/download';
import {
  SHAPES,
  applyPair,
  chooseShape,
  contentField,
  shapeRadio,
  showCurrent,
  type ShapeName,
} from './support/dot-shape';

/*
 * dot-shape spec §5 AC-07, AC-08 + §6 «Телефон», «Стабільність розкладки», «Доступність»
 * (screens.md SCR-01 focus · keyboard, focus · touch). Against the production build.
 */

const CONTENT = 'https://example.com';

function group(page: Page) {
  return page.getByRole('group', { name: 'Dot shape', exact: true });
}

function preview(page: Page) {
  return page.getByRole('img', { name: 'QR code for your text', exact: true });
}

/** The visible card of a shape: the label of its radio. */
function card(page: Page, name: ShapeName) {
  return group(page).locator('label').filter({ hasText: name });
}

/** Whether the dots of the current preview are drawn with arcs of the given radius. */
async function dotsAre(page: Page, shape: ShapeName) {
  const dots = /<path [^>]*d="([^"]+)"/.exec(await previewMarkup(page))![1]!;
  if (shape === 'Square') return !dots.includes('a');
  return dots.includes(shape === 'Circle' ? 'a.5 .5' : 'a.25 .25');
}

test.describe('AC-07: keyboard and screen reader', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
    await showCurrent(page, CONTENT);
  });

  test('Tab enters on the chosen shape, arrows choose and redraw, Space keeps, Tab leaves to the Frame shape group', async ({
    page,
  }) => {
    await page.getByRole('button', { name: 'Swap colors' }).focus();
    await page.keyboard.press('Tab');
    await expect(shapeRadio(page, 'Square')).toBeFocused();

    await page.keyboard.press('ArrowRight');
    await expect(shapeRadio(page, 'Rounded')).toBeFocused();
    await expect(shapeRadio(page, 'Rounded')).toBeChecked();
    expect(await dotsAre(page, 'Rounded')).toBe(true);

    await page.keyboard.press('ArrowDown');
    await expect(shapeRadio(page, 'Circle')).toBeChecked();
    expect(await dotsAre(page, 'Circle')).toBe(true);

    // From the last shape the arrow wraps to the first.
    await page.keyboard.press('ArrowRight');
    await expect(shapeRadio(page, 'Square')).toBeChecked();
    expect(await dotsAre(page, 'Square')).toBe(true);

    await page.keyboard.press('ArrowLeft');
    await expect(shapeRadio(page, 'Circle')).toBeChecked();
    const before = await previewMarkup(page);
    await page.keyboard.press('Space');
    await expect(shapeRadio(page, 'Circle')).toBeChecked();
    expect(await previewMarkup(page)).toBe(before);

    // eye-style: the Corner eyes groups follow Dot shape; Tab enters Frame shape on its checked shape.
    const frameSquare = page
      .getByRole('group', { name: 'Frame shape' })
      .getByRole('radio', { name: 'Square', exact: true });
    await page.keyboard.press('Tab');
    await expect(frameSquare).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(shapeRadio(page, 'Circle')).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('button', { name: 'Swap colors' })).toBeFocused();
  });

  test('Space chooses the focused shape', async ({ page }) => {
    await openAccordion(page, 'Shapes');
    await shapeRadio(page, 'Rounded').focus();
    await page.keyboard.press('Space');

    await expect(shapeRadio(page, 'Rounded')).toBeChecked();
    expect(await dotsAre(page, 'Rounded')).toBe(true);
  });

  test('the group, the shapes and the checked state are named; the thumbnails are not', async ({
    page,
  }) => {
    await chooseShape(page, 'Rounded');

    await expect(group(page)).toHaveAccessibleName('Dot shape');
    const names = await group(page)
      .getByRole('radio')
      .evaluateAll((radios) =>
        radios.map((radio) => (radio as HTMLInputElement).labels![0]!.textContent),
      );
    expect(names.map((name) => name!.replace('✓', '').trim())).toEqual([
      'Square',
      'Rounded',
      'Circle',
    ]);
    for (const name of SHAPES) {
      await expect(shapeRadio(page, name)).toHaveAccessibleName(name);
      if (name === 'Rounded') await expect(shapeRadio(page, name)).toBeChecked();
      else await expect(shapeRadio(page, name)).not.toBeChecked();
    }
    await expect(group(page).locator('svg')).toHaveCount(3);
    for (const svg of await group(page).locator('svg').all()) {
      await expect(svg).toHaveAttribute('aria-hidden', 'true');
    }
    const snapshot = await group(page).ariaSnapshot();
    expect(snapshot).not.toMatch(/img/);
  });

  test('thumbnails and borders keep their computed colours when the visitor changes colours', async ({
    page,
  }) => {
    const colours = () =>
      group(page)
        .locator('label')
        .evaluateAll((labels) =>
          labels.map((label) => {
            const svg = label.querySelector('svg')!;
            return [getComputedStyle(svg).fill, getComputedStyle(label).borderTopColor].join(' ');
          }),
        );
    await openAccordion(page, 'Shapes');
    const before = await colours();
    expect(before).toHaveLength(3);

    await applyPair(page, { module: '#7a1f2b', background: '#e3eedb' });
    await page.getByRole('button', { name: 'Swap colors' }).click();
    await openAccordion(page, 'Shapes');

    expect(await colours()).toEqual(before);
  });
});

test.describe('screens.md card typography', () => {
  test('every shape name is set in --line-height-tight', async ({ page }) => {
    await page.goto('./');
    await openAccordion(page, 'Shapes');

    const names = await group(page)
      .locator('label')
      .evaluateAll((labels) => {
        const tight = Number(
          getComputedStyle(document.documentElement).getPropertyValue('--line-height-tight'),
        );
        return labels.map((label) => {
          const name = [...label.querySelectorAll('span:not([data-check])')].find(
            (span) => span.children.length === 0 && span.textContent?.trim(),
          )!;
          const style = getComputedStyle(name);
          return {
            text: name.textContent,
            ratio: parseFloat(style.lineHeight) / parseFloat(style.fontSize),
            tight,
          };
        });
      });

    expect(names.map(({ text }) => text)).toEqual([...SHAPES]);
    for (const { ratio, tight } of names) {
      expect(tight).toBeGreaterThan(0);
      expect(ratio).toBeCloseTo(tight, 2);
    }
  });
});

test.describe('AC-07: axe', () => {
  for (const [state, reach] of [
    ['default', async () => {}],
    ['Circle chosen', async (page: Page) => chooseShape(page, 'Circle')],
    ['focus on a shape', async (page: Page) => shapeRadio(page, 'Rounded').focus()],
  ] as const) {
    test(`finds no serious or critical violation with the Dot shape group: ${state}`, async ({
      page,
    }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      await openAccordion(page, 'Shapes');
      await reach(page);
      await expect(group(page).getByRole('radio')).toHaveCount(3);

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
  { width: 390, height: 844 },
]) {
  test.describe(`AC-08: phone ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    async function expectWholeCode(page: Page, label: string) {
      const box = await preview(page).boundingBox();
      expect(box, label).not.toBeNull();
      expect(box!.y, `${label}: top`).toBeGreaterThanOrEqual(0);
      expect(box!.x, `${label}: left`).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height, `${label}: bottom`).toBeLessThanOrEqual(viewport.height);
      expect(box!.x + box!.width, `${label}: right`).toBeLessThanOrEqual(viewport.width);
    }

    test('every shape card is a touch target of at least 44×44 CSS pixels', async ({ page }) => {
      await page.goto('./');
      await openAccordion(page, 'Shapes');
      for (const name of SHAPES) {
        for (const target of [card(page, name), shapeRadio(page, name)]) {
          const box = await target.boundingBox();
          expect(box!.width, `${name} width`).toBeGreaterThanOrEqual(44);
          expect(box!.height, `${name} height`).toBeGreaterThanOrEqual(44);
        }
      }
    });

    test('the whole code stays on screen after a tap on every shape', async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      await contentField(page).blur();
      await openAccordion(page, 'Shapes');

      for (const name of [...SHAPES].reverse()) {
        await shapeRadio(page, name).scrollIntoViewIfNeeded();
        await shapeRadio(page, name).tap();
        await expect(shapeRadio(page, name)).toBeChecked();
        expect(await dotsAre(page, name), `${name} drawn`).toBe(true);
        await expectWholeCode(page, `tap ${name}`);
      }
    });

    test('the whole code stays on screen and the focused card is not under it, for keyboard focus', async ({
      page,
    }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      await page.getByRole('button', { name: 'Swap colors' }).focus();
      await page.keyboard.press('Tab');

      for (const name of ['Square', 'Rounded', 'Circle'] as const) {
        if (name !== 'Square') await page.keyboard.press('ArrowRight');
        await expect(shapeRadio(page, name)).toBeFocused();
        await expectWholeCode(page, `focus ${name}`);
        const previewBox = (await preview(page).boundingBox())!;
        const cardBox = (await card(page, name).boundingBox())!;
        expect(cardBox.y, `${name} card below the sticky preview`).toBeGreaterThanOrEqual(
          previewBox.y + previewBox.height,
        );
        expect(cardBox.y + cardBox.height, `${name} card on screen`).toBeLessThanOrEqual(
          viewport.height,
        );
      }
    });
  });
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
]) {
  test.describe(`CLS at ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test('CLS = 0 when the shape changes', async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      await openAccordion(page, 'Shapes');
      await page.evaluate(() => {
        const w = window as unknown as { __cls: number };
        w.__cls = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as { value: number }[]) {
            w.__cls += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: false });
      });

      for (const name of ['Rounded', 'Circle', 'Square', 'Circle'] as const) {
        await chooseShape(page, name);
      }
      await page.evaluate(
        () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50))),
      );

      expect(await page.evaluate(() => (window as unknown as { __cls: number }).__cls)).toBe(0);
    });
  });
}
