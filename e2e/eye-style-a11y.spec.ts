/// <reference lib="dom" />
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { contentField, shapeRadio, showCurrent } from './support/dot-shape';
import { previewMarkup } from './support/download';
import {
  EYE_SHAPES,
  frameRadio,
  pupilGroup,
  pupilHex,
  pupilRadio,
  samePupilAsModule,
  type EyeShapeName,
} from './support/eyes';

/*
 * eye-style spec §5 AC-12, AC-13 + §6 «Телефон», «Стабільність розкладки», «Доступність»
 * (screens.md SCR-01 focus · keyboard, focus · touch). Against the production build.
 */

const CONTENT = 'https://example.com';
const PUPIL_BG = 'Pupil and background colors must be different.';

function frameGroup(page: Page) {
  return page.getByRole('group', { name: 'Frame shape', exact: true });
}

function pupilShapeGroup(page: Page) {
  return page.getByRole('group', { name: 'Pupil shape', exact: true });
}

function preview(page: Page) {
  return page.getByRole('img', { name: 'QR code for your text', exact: true });
}

/** The visible card of an option: the label of its radio. */
function cardOf(radio: Locator) {
  return radio.locator('xpath=following-sibling::label[1]');
}

/** [frames, pupils] `d` of the current preview. */
async function eyePaths(page: Page) {
  const markup = await previewMarkup(page);
  const [, frames, pupils] = [...markup.matchAll(/<path [^>]*d="([^"]+)"/g)].map(([, d]) => d!);
  return { frames: frames!, pupils: pupils! };
}

const FRAME_ARC: Record<EyeShapeName, RegExp> = {
  Square: /^[^a]*$/,
  Rounded: /a1\.75 1\.75/,
  Circle: /a3\.5 3\.5/,
};
const PUPIL_ARC: Record<EyeShapeName, RegExp> = {
  Square: /^[^a]*$/,
  Rounded: /a0\.75 0\.75/,
  Circle: /a1\.5 1\.5/,
};

test.describe('AC-12: keyboard and screen reader', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('./');
    await showCurrent(page, CONTENT);
  });

  test('Tab enters each group on the chosen shape, arrows choose and redraw, Space keeps, Tab leaves to Download PNG', async ({
    page,
  }) => {
    await openAccordion(page, 'Shapes');
    await shapeRadio(page, 'Square').focus();
    await page.keyboard.press('Tab');
    await expect(frameRadio(page, 'Square')).toBeFocused();

    for (const name of ['Rounded', 'Circle'] as const) {
      await page.keyboard.press('ArrowRight');
      await expect(frameRadio(page, name)).toBeFocused();
      await expect(frameRadio(page, name)).toBeChecked();
      expect((await eyePaths(page)).frames).toMatch(FRAME_ARC[name]);
    }
    // From the last shape the arrow wraps to the first.
    await page.keyboard.press('ArrowDown');
    await expect(frameRadio(page, 'Square')).toBeChecked();
    expect((await eyePaths(page)).frames).toMatch(FRAME_ARC.Square);

    await page.keyboard.press('ArrowLeft');
    await expect(frameRadio(page, 'Circle')).toBeChecked();
    const before = await previewMarkup(page);
    await page.keyboard.press('Space');
    await expect(frameRadio(page, 'Circle')).toBeChecked();
    expect(await previewMarkup(page)).toBe(before);

    await page.keyboard.press('Tab');
    await expect(pupilRadio(page, 'Square')).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(pupilRadio(page, 'Rounded')).toBeChecked();
    expect((await eyePaths(page)).pupils).toMatch(PUPIL_ARC.Rounded);
    expect((await eyePaths(page)).frames).toMatch(FRAME_ARC.Circle);

    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Download PNG' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(pupilRadio(page, 'Rounded')).toBeFocused();
  });

  test('the region, the groups, the shapes and the checked state are named; the thumbnails are not', async ({
    page,
  }) => {
    await openAccordion(page, 'Shapes');
    const region = page.getByRole('region', { name: 'Corner eyes' });
    await expect(region.getByRole('heading', { level: 4, name: 'Corner eyes' })).toBeVisible();
    await expect(region.getByRole('heading', { level: 5 })).toHaveText([
      'Frame shape',
      'Pupil shape',
    ]);

    for (const [group, radio] of [
      [frameGroup(page), frameRadio],
      [pupilShapeGroup(page), pupilRadio],
    ] as const) {
      for (const name of EYE_SHAPES) {
        await expect(radio(page, name)).toHaveAccessibleName(name);
        if (name === 'Square') await expect(radio(page, name)).toBeChecked();
        else await expect(radio(page, name)).not.toBeChecked();
      }
      await expect(group.locator('svg')).toHaveCount(3);
      for (const svg of await group.locator('svg').all()) {
        await expect(svg).toHaveAttribute('aria-hidden', 'true');
      }
      expect(await group.ariaSnapshot()).not.toMatch(/img/);
    }
  });

  test('"Same as module color" is the first, chosen radio of "Pupil color", where Tab enters the group', async ({
    page,
  }) => {
    await page
      .getByRole('group', { name: 'Background color', exact: true })
      .getByRole('textbox', { name: 'Hex code' })
      .focus();
    await page.keyboard.press('Tab');

    await expect(samePupilAsModule(page)).toBeFocused();
    await expect(samePupilAsModule(page)).toBeChecked();
    await expect(samePupilAsModule(page)).toHaveAccessibleName(/^Same as module color/);
    await expect(pupilGroup(page).getByRole('radio')).toHaveCount(6);

    await page.keyboard.press('ArrowRight');
    await expect(pupilGroup(page).getByRole('radio', { name: 'Espresso #2a1e16' })).toBeChecked();
  });

  test('eye thumbnails and card borders keep their computed colours when the visitor changes colours', async ({
    page,
  }) => {
    const colours = () =>
      page
        .getByRole('region', { name: 'Corner eyes' })
        .locator('label')
        .evaluateAll((labels) =>
          labels.map((label) =>
            [
              ...[...label.querySelectorAll('path')].map((path) => getComputedStyle(path).fill),
              getComputedStyle(label).borderTopColor,
            ].join(' '),
          ),
        );
    await openAccordion(page, 'Shapes');
    const before = await colours();
    expect(before).toHaveLength(6);

    await openAccordion(page, 'Colors');
    await page.getByRole('button', { name: 'Swap colors' }).click();
    await pupilGroup(page).getByRole('radio', { name: 'Rust #9a3b12' }).check();

    await openAccordion(page, 'Shapes');
    expect(await colours()).toEqual(before);
  });
});

test.describe('AC-12: axe', () => {
  for (const [state, reach] of [
    ['default', async () => {}],
    [
      'circle eyes chosen',
      async (page: Page) => {
        await openAccordion(page, 'Shapes');
        await frameRadio(page, 'Circle').click();
        await pupilRadio(page, 'Circle').click();
      },
    ],
    [
      'focus on an eye shape',
      async (page: Page) => {
        await openAccordion(page, 'Shapes');
        await frameRadio(page, 'Rounded').focus();
      },
    ],
    [
      'error · pupil-background',
      async (page: Page) => {
        await openAccordion(page, 'Colors');
        await pupilHex(page).fill('#ffffff');
        await pupilHex(page).press('Enter');
        await expect(page.getByText(PUPIL_BG)).toBeVisible();
      },
    ],
  ] as const) {
    test(`finds no serious or critical violation: ${state}`, async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      await openAccordion(page, 'Shapes');
      await expect(frameGroup(page).getByRole('radio')).toHaveCount(3);
      await reach(page);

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
  test.describe(`AC-13: phone ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    /** One CSS pixel: the most a card may poke past the screen edge through sub-pixel rounding. */
    const SUBPIXEL = 1;

    async function expectWholeCode(page: Page, label: string) {
      const box = await preview(page).boundingBox();
      expect(box, label).not.toBeNull();
      expect(box!.y, `${label}: top`).toBeGreaterThanOrEqual(0);
      expect(box!.x, `${label}: left`).toBeGreaterThanOrEqual(0);
      expect(box!.y + box!.height, `${label}: bottom`).toBeLessThanOrEqual(viewport.height);
      expect(box!.x + box!.width, `${label}: right`).toBeLessThanOrEqual(viewport.width);
    }

    /** Every option this step adds: frame and pupil shapes, "Same as module color", pupil swatches. */
    function options(page: Page): [string, Locator][] {
      return [
        ...EYE_SHAPES.map((name) => [`frame ${name}`, frameRadio(page, name)] as [string, Locator]),
        ...EYE_SHAPES.map((name) => [`pupil ${name}`, pupilRadio(page, name)] as [string, Locator]),
        ['Same as module color', samePupilAsModule(page)],
        ...[
          'Espresso #2a1e16',
          'Burgundy #7a1f2b',
          'Rust #9a3b12',
          'Olive #4a5a1c',
          'Plum #4b2a4f',
        ].map(
          (name) =>
            [name, pupilGroup(page).getByRole('radio', { name, exact: true })] as [string, Locator],
        ),
      ];
    }

    /** Where an option lives: the eye shapes in «Shapes», the pupil colours in «Colors». */
    const accordionOf = (name: string) => (/^(frame|pupil) /.test(name) ? 'Shapes' : 'Colors');

    test('every eye card, "Same as module color" and every pupil swatch is a touch target of at least 44×44', async ({
      page,
    }) => {
      await page.goto('./');
      for (const [name, radio] of options(page)) {
        await openAccordion(page, accordionOf(name));
        for (const target of [cardOf(radio), radio]) {
          const box = await target.boundingBox();
          expect(box!.width, `${name} width`).toBeGreaterThanOrEqual(44);
          expect(box!.height, `${name} height`).toBeGreaterThanOrEqual(44);
        }
      }
    });

    test('the whole code stays on screen after a tap on every option', async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      await contentField(page).blur();

      for (const [name, radio] of options(page).reverse()) {
        await openAccordion(page, accordionOf(name));
        await radio.scrollIntoViewIfNeeded();
        await radio.tap();
        await expect(radio, name).toBeChecked();
        await expectWholeCode(page, `tap ${name}`);
      }
    });

    test('the whole code stays on screen and the focused card is not under it, for keyboard focus', async ({
      page,
    }) => {
      await page.goto('./');
      await showCurrent(page, CONTENT);
      await openAccordion(page, 'Shapes');
      await shapeRadio(page, 'Square').focus();

      for (const [radio, names] of [
        [frameRadio, EYE_SHAPES],
        [pupilRadio, EYE_SHAPES],
      ] as const) {
        await page.keyboard.press('Tab');
        for (const name of names) {
          if (name !== 'Square') await page.keyboard.press('ArrowRight');
          await expect(radio(page, name)).toBeFocused();
          await expectWholeCode(page, `focus ${name}`);
          const previewBox = (await preview(page).boundingBox())!;
          const cardBox = (await cardOf(radio(page, name)).boundingBox())!;
          expect(cardBox.y, `${name} card below the sticky preview`).toBeGreaterThanOrEqual(
            previewBox.y + previewBox.height,
          );
          // Focus scrolls the card to the bottom edge; scroll offsets are whole pixels, so on Linux
          // (other font metrics) its fractional bottom can sit up to a pixel past it (fix 2026-12-14).
          expect(cardBox.y + cardBox.height, `${name} card on screen`).toBeLessThanOrEqual(
            viewport.height + SUBPIXEL,
          );
        }
        // Back to Square, so the next group's Tab order starts from a known state.
        await page.keyboard.press('ArrowRight');
      }
    });
  });
}

/** The layout shift recorded so far, after the last change has been painted and reported. */
async function cls(page: Page): Promise<number> {
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => setTimeout(resolve, 50))),
  );
  return page.evaluate(() => (window as unknown as { __cls: number }).__cls);
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
]) {
  test.describe(`CLS at ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test('CLS = 0 when the eye shapes and the pupil colour change, and when the pupil explanation appears', async ({
      page,
    }) => {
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
        await frameRadio(page, name).click();
        await pupilRadio(page, name).click();
      }
      // The switch to the colours is not what this test measures: nothing may have moved before it,
      // and the count starts again after it.
      expect(await cls(page)).toBe(0);
      await openAccordion(page, 'Colors');
      await cls(page);
      await page.evaluate(() => ((window as unknown as { __cls: number }).__cls = 0));
      await pupilGroup(page).getByRole('radio', { name: 'Plum #4b2a4f' }).check();
      await samePupilAsModule(page).check();
      await pupilHex(page).fill('#ffffff');
      await pupilHex(page).press('Enter');
      await expect(page.getByText(PUPIL_BG)).toBeVisible();

      expect(await cls(page)).toBe(0);
    });
  });
}
