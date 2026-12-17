/// <reference lib="dom" />
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  TEXT,
  TITLE,
  colorGroup,
  firePicker,
  hexField,
  picker,
  warningItems,
  warningRegion,
} from './support/readability';

/*
 * readability-warning spec §5 AC-09, AC-11 (screens.md SCR-01 «Розкладка», W3): the warning never
 * moves the code or the download actions, the code and the banner both fit a phone screen, Tab
 * never visits the banner, focus is never hidden under it, and axe finds nothing serious. Against
 * the production build.
 */

const CONTENT = 'https://example.com';

const preview = (page: Page) =>
  page.getByRole('img', { name: 'QR code for your text', exact: true });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

async function showCurrent(page: Page) {
  await page.goto('./');
  await page.getByRole('textbox', { name: 'Text or link' }).fill(CONTENT);
  await expect(preview(page)).toBeVisible();
  await page.getByRole('textbox', { name: 'Text or link' }).blur();
}

/** Clicks a button from the page itself: no scrolling, no focus move. */
async function clickInPage(page: Page, name: string) {
  await button(page, name).evaluate((b) => (b as HTMLButtonElement).click());
}

/** Applies a color as a finished picker choice: no focus, no scrolling. */
async function pick(
  page: Page,
  group: 'Module color' | 'Background color' | 'Pupil color',
  value: string,
) {
  await firePicker(picker(page, group), value, 'change');
}

/** Document positions of the preview and both download buttons. */
async function positions(page: Page) {
  return page.evaluate(() => {
    const box = (el: Element | null | undefined) => {
      const r = el!.getBoundingClientRect();
      return { x: r.x + scrollX, y: r.y + scrollY, w: r.width, h: r.height };
    };
    const buttons = [...document.querySelectorAll('button')];
    return {
      preview: box(document.querySelector('[role="img"]')),
      svg: box(buttons.find((b) => b.textContent === 'Download SVG')),
      png: box(buttons.find((b) => b.textContent === 'Download PNG')),
    };
  });
}

/** The W3 worst case on a phone: four reasons. */
async function fourReasons(page: Page) {
  await pick(page, 'Background color', '#777777');
  await pick(page, 'Module color', '#999999');
  await pick(page, 'Pupil color', '#555555');
  await expect(warningItems(page)).toHaveText([
    TEXT.moduleLighter,
    TEXT.inversion,
    TEXT.pupilDarker,
    TEXT.mixedPupilDarker,
  ]);
}

/**
 * Tabs from the module hex field onto the background group's swatches and checks the focused
 * swatch is fully on screen and not under the banner (WCAG 2.2 SC 2.4.11). On a phone the banner
 * then shows only its title; all four reasons stay in the accessibility tree.
 */
async function expectFocusedSwatchClear(page: Page, viewportHeight: number) {
  const radios = colorGroup(page, 'Background color').getByRole('radio');
  await hexField(page, 'Module color').focus();
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    if (await radios.evaluateAll((els) => els.some((el) => el === document.activeElement))) break;
  }
  // Tab really reached a background swatch: otherwise the checks below would measure another control.
  expect(
    await radios.evaluateAll((els) => els.some((el) => el === document.activeElement)),
    'Tab reached a Background color swatch',
  ).toBe(true);
  const cell = page.locator(':focus').locator('xpath=..');
  const hit = await cell.evaluate((element) => {
    const r = element.getBoundingClientRect();
    const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
    return { covered: !element.contains(at), top: r.top, bottom: r.bottom };
  });
  expect(hit.covered, `focused swatch at ${hit.top}–${hit.bottom}`).toBe(false);
  expect(hit.bottom).toBeLessThanOrEqual(viewportHeight + 1);
  await expect(warningRegion(page).getByRole('heading', { name: TITLE })).toBeVisible();
  // Collapsed to its title: the reasons are visually hidden (1×1 px), yet all four are still read.
  const list = await warningRegion(page)
    .getByRole('list')
    .evaluate((ul) => {
      const r = ul.getBoundingClientRect();
      return { width: r.width, height: r.height };
    });
  expect(list, 'the reasons list is visually collapsed').toEqual({ width: 1, height: 1 });
  await expect(warningItems(page)).toHaveCount(4);
}

/**
 * Scrolled to the end of the page, both download buttons can be tapped: a hit-test at each centre
 * lands on the button, not the banner (review R4-3). The banner then shows only its title and all
 * four reasons stay in the accessibility tree. Then Tab onto «Download SVG» from the control before
 * it leaves the focused button clear of the banner too.
 */
async function expectDownloadsClear(page: Page) {
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  for (const name of ['Download SVG', 'Download PNG']) {
    await expect
      .poll(
        () =>
          button(page, name).evaluate((b) => {
            const r = b.getBoundingClientRect();
            return b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
          }),
        { message: `${name} under the banner at the end of the page`, timeout: 2000 },
      )
      .toBe(true);
  }
  await expect(warningRegion(page).getByRole('heading', { name: TITLE })).toBeVisible();
  await expect(warningItems(page)).toHaveCount(4);

  const svg = button(page, 'Download SVG');
  await page.evaluate(() => scrollTo(0, 0));
  await svg.evaluate((b) => {
    const controls = [...document.querySelectorAll<HTMLElement>('input, button, [tabindex]')];
    controls[controls.indexOf(b as HTMLElement) - 1]!.focus({ preventScroll: true });
  });
  await page.keyboard.press('Tab');
  await expect(svg).toBeFocused();
  const hit = await svg.evaluate((b) => {
    const r = b.getBoundingClientRect();
    return {
      clear: b.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)),
      top: r.top,
      bottom: r.bottom,
    };
  });
  expect(hit.clear, `focused Download SVG at ${hit.top}–${hit.bottom}`).toBe(true);
}

for (const viewport of [
  { width: 1280, height: 800 },
  { width: 360, height: 640 },
]) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test('0 px shift of the preview and the download actions as the warning appears, changes and goes (AC-09)', async ({
      page,
    }) => {
      await showCurrent(page);
      const base = await positions(page);
      const steps: [string, () => Promise<void>, number][] = [
        ['1 reason (Swap colors)', () => clickInPage(page, 'Swap colors'), 1],
        ['none (Swap back)', () => clickInPage(page, 'Swap colors'), 0],
        ['background #777777', () => pick(page, 'Background color', '#777777'), 0],
        ['2 reasons', () => pick(page, 'Module color', '#999999'), 2],
        ['4 reasons', () => pick(page, 'Pupil color', '#555555'), 4],
        ['none (Reset colors)', () => clickInPage(page, 'Reset colors'), 0],
      ];
      for (const [label, step, count] of steps) {
        await step();
        if (count === 0) await expect(warningRegion(page), label).toHaveCount(0);
        else await expect(warningItems(page), label).toHaveCount(count);
        expect(await positions(page), label).toEqual(base);
      }
    });

    for (const reasons of [0, 1, 4] as const) {
      test(`axe finds no serious or critical violation with ${reasons} reasons`, async ({
        page,
      }) => {
        await showCurrent(page);
        if (reasons === 1) await clickInPage(page, 'Swap colors');
        if (reasons === 4) await fourReasons(page);
        await expect(warningRegion(page)).toHaveCount(reasons === 0 ? 0 : 1);

        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(
          violations
            .filter((v) => v.impact === 'serious' || v.impact === 'critical')
            .map((v) => `${v.impact} ${v.id}: ${v.help}`),
        ).toEqual([]);
      });
    }
  });
}

test('Tab never visits the banner, and its appearance leaves focus where it was (AC-09)', async ({
  page,
}) => {
  await showCurrent(page);
  await button(page, 'Swap colors').focus();
  await page.keyboard.press('Enter');
  await expect(warningItems(page)).toHaveText([TEXT.inversion]);
  await expect(button(page, 'Swap colors')).toBeFocused();
  await fourReasons(page);

  await page.getByRole('textbox', { name: 'Text or link' }).focus();
  for (let i = 0; i < 200; i++) {
    await page.keyboard.press('Tab');
    const where = await page.evaluate(() => {
      const active = document.activeElement!;
      return {
        inBanner: !!active.closest('section h2 + ul, section:has(> h2 + ul)'),
        isPng: active.textContent === 'Download PNG',
      };
    });
    expect(where.inBanner, `Tab stop ${i + 1}`).toBe(false);
    if (where.isPng) return;
  }
  throw new Error('Tab never reached Download PNG');
});

for (const viewport of [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
]) {
  test.describe(`AC-11: phone ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });

    async function expectOnScreen(page: Page, label: string) {
      for (const [name, locator] of [
        ['preview', preview(page)],
        ['banner', warningRegion(page)],
      ] as const) {
        const box = await locator.boundingBox();
        expect(box, `${label}: ${name}`).not.toBeNull();
        expect(box!.y, `${label}: ${name} top`).toBeGreaterThanOrEqual(0);
        expect(box!.x, `${label}: ${name} left`).toBeGreaterThanOrEqual(0);
        expect(box!.y + box!.height, `${label}: ${name} bottom`).toBeLessThanOrEqual(
          viewport.height,
        );
        expect(box!.x + box!.width, `${label}: ${name} right`).toBeLessThanOrEqual(viewport.width);
      }
      // Right after the tap, before any scrolling: the banner shows in full, not collapsed to its
      // title (AC-11; the download actions are still below the screen, review R5-1).
      const full = await warningRegion(page).evaluate((banner) => {
        const b = banner.getBoundingClientRect();
        const list = banner.querySelector('ul')!.getBoundingClientRect();
        const last = banner.querySelector('li:last-child')!.getBoundingClientRect();
        return {
          collapsed: document.documentElement.hasAttribute('data-warning-collapsed'),
          list: { width: list.width, height: list.height },
          inside: last.top >= b.top && last.bottom <= b.bottom,
        };
      });
      // Collapsed, the list is visually hidden at 1×1 px while each reason keeps its own height
      // (review R6-1): unlike a reason's own height, the list's size tells a full banner from a
      // collapsed one. The `inside` check below catches the collapse too; keep both.
      expect(full.collapsed, `${label}: banner collapsed at the tap`).toBe(false);
      expect(full.list.height, `${label}: reasons list height at the tap`).toBeGreaterThan(1);
      expect(full.list, `${label}: reasons list visually hidden at the tap`).not.toEqual({
        width: 1,
        height: 1,
      });
      expect(full.inside, `${label}: last reason inside the banner at the tap`).toBe(true);
    }

    test('after a tap that gives 1, 2 and 4 reasons, the code and the banner are both on screen', async ({
      page,
    }) => {
      await showCurrent(page);
      await button(page, 'Swap colors').tap();
      await expect(warningItems(page)).toHaveCount(1);
      await expectOnScreen(page, '1 reason');

      await button(page, 'Reset colors').tap();
      await pick(page, 'Pupil color', '#7a1f2b');
      await button(page, 'Swap colors').tap();
      await expect(warningItems(page)).toHaveText([TEXT.inversion, TEXT.pupilLighter]);
      await expectOnScreen(page, '2 reasons');

      await button(page, 'Reset colors').tap();
      await pick(page, 'Background color', '#777777');
      await pick(page, 'Module color', '#999999');
      // Burgundy on #777777 is 2.28:1: a pupil-contrast reason at any threshold the ladder may set
      // (3–5:1, spec AC-10). Espresso (3.62:1) gives one only above 3.62:1.
      const burgundy = colorGroup(page, 'Pupil color').getByRole('radio', {
        name: 'Burgundy #7a1f2b',
        exact: true,
      });
      await burgundy.scrollIntoViewIfNeeded();
      await burgundy.tap();
      await expect(warningItems(page)).toHaveCount(4);
      await expectOnScreen(page, '4 reasons');

      // A tap gives focus but no :focus-visible, so by itself it never collapses the banner (AC-09):
      // with the download actions scrolled off screen, all four reasons still show in full.
      await expect(burgundy).toBeFocused();
      await page.evaluate(() => scrollTo(0, 0));
      await expect(burgundy).toBeFocused();
      const shown = await warningRegion(page).evaluate((banner) => {
        const b = banner.getBoundingClientRect();
        const list = banner.querySelector('ul')!.getBoundingClientRect();
        const last = banner.querySelector('li:last-child')!.getBoundingClientRect();
        return {
          list: { width: list.width, height: list.height },
          inside: last.top >= b.top && last.bottom <= b.bottom,
        };
      });
      expect(shown.list.height, 'the reasons list shows after a tap').toBeGreaterThan(1);
      expect(shown.list, 'the reasons list is not visually hidden').not.toEqual({
        width: 1,
        height: 1,
      });
      expect(shown.inside, 'the last reason is inside the banner').toBe(true);
    });

    test('with 4 reasons, a swatch focused from the keyboard is not under the banner', async ({
      page,
    }) => {
      await showCurrent(page);
      await fourReasons(page);
      await expectFocusedSwatchClear(page, viewport.height);
    });

    test('with 4 reasons, a hex field near the top stays there on focus, clear of the on-screen keyboard', async ({
      page,
    }) => {
      await showCurrent(page);
      await fourReasons(page);
      const field = hexField(page, 'Module color');
      // The visitor has scrolled the field up near the top of the screen, with focus still on the
      // module color picker they used last, then reaches the field with Tab (review R2-2).
      await field.evaluate((el) => scrollBy(0, el.getBoundingClientRect().top - 60));
      await picker(page, 'Module color').evaluate((el) =>
        (el as HTMLElement).focus({ preventScroll: true }),
      );
      await page.keyboard.press('Tab');
      await expect(field).toBeFocused();
      const box = await field.evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { top: r.top, bottom: r.bottom };
      });
      expect(box.top, `hex field at ${box.top}–${box.bottom}`).toBeGreaterThanOrEqual(0);
      expect(box.bottom, `hex field at ${box.top}–${box.bottom}`).toBeLessThanOrEqual(300);
    });

    test('with focus in a hex field the banner is visually hidden but still in the accessibility tree', async ({
      page,
    }) => {
      await showCurrent(page);
      await fourReasons(page);
      await hexField(page, 'Background color').focus();

      await expect(page.getByRole('region', { name: TITLE })).toHaveCount(1);
      const covered = await warningRegion(page).evaluate((banner) => {
        const r = banner.getBoundingClientRect();
        const at = document.elementFromPoint(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20));
        return banner.contains(at);
      });
      expect(covered, 'the banner still paints over the page').toBe(false);
      await expect(hexField(page, 'Background color')).toBeInViewport();
    });

    test('with 4 reasons, the download buttons are tappable at the end of the page and clear of the banner on Tab (AC-09)', async ({
      page,
    }) => {
      await showCurrent(page);
      await fourReasons(page);
      await expectDownloadsClear(page);
    });
  });
}

/** WCAG 1.4.12 text spacing: taller text, as other fonts give (the Linux CI runner, review fix). */
const TEXT_SPACING = `* { line-height: 1.5 !important; letter-spacing: 0.12em !important;
  word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }`;

for (const viewport of [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
]) {
  test.describe(`AC-09: phone ${viewport.width}×${viewport.height} with WCAG 1.4.12 text spacing`, () => {
    // The override is injected as a <style> tag, which the page's CSP would refuse.
    test.use({ viewport, hasTouch: true, isMobile: true, bypassCSP: true });

    test('with 4 reasons, a swatch focused from the keyboard is not under the banner', async ({
      page,
    }) => {
      await showCurrent(page);
      await page.addStyleTag({ content: TEXT_SPACING });
      await fourReasons(page);
      await expectFocusedSwatchClear(page, viewport.height);
    });

    test('with 4 reasons, the download buttons are tappable at the end of the page and clear of the banner on Tab', async ({
      page,
    }) => {
      await showCurrent(page);
      await page.addStyleTag({ content: TEXT_SPACING });
      await fourReasons(page);
      await expectDownloadsClear(page);
    });
  });
}

test.describe('1280×800 with WCAG 1.4.12 text spacing', () => {
  // The override is injected as a <style> tag, which the page's CSP would refuse.
  test.use({ viewport: { width: 1280, height: 800 }, bypassCSP: true });

  test('the banner hangs below the real bottom of the download actions, never over them', async ({
    page,
  }) => {
    await showCurrent(page);
    await page.addStyleTag({
      content: `* { line-height: 1.5 !important; letter-spacing: 0.12em !important;
        word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }`,
    });
    await fourReasons(page);

    const { actionsHeight, fallbackHeight, actionsBottom, bannerTop } = await page.evaluate(() => {
      const svg = [...document.querySelectorAll('button')].find(
        (b) => b.textContent === 'Download SVG',
      )!;
      const root = svg.parentElement!.parentElement!;
      const bottoms = [root, ...root.querySelectorAll('*')].map(
        (el) => el.getBoundingClientRect().bottom,
      );
      // The step-3 token in pixels, as a box of exactly that block size reports it.
      const probe = document.createElement('div');
      probe.style.setProperty('block-size', 'var(--actions-block-size)');
      document.body.append(probe);
      const fallbackHeight = probe.getBoundingClientRect().height;
      probe.remove();
      const banner = document.querySelector('section[aria-labelledby]')!;
      return {
        actionsHeight: Math.max(...bottoms) - root.getBoundingClientRect().top,
        fallbackHeight,
        actionsBottom: Math.max(...bottoms),
        bannerTop: banner.getBoundingClientRect().top,
      };
    });
    // Review R2-1: without this the check below proves nothing on a machine whose fonts keep the
    // spaced-out labels on one line — a banner hung from the token would pass it too.
    expect(fallbackHeight, 'the --actions-block-size token resolves').toBeGreaterThan(0);
    expect(
      actionsHeight,
      `the text-spacing override grows the actions (${actionsHeight} px) past --actions-block-size (${fallbackHeight} px)`,
    ).toBeGreaterThan(fallbackHeight);
    expect(
      bannerTop,
      `banner at ${bannerTop}, actions end at ${actionsBottom}`,
    ).toBeGreaterThanOrEqual(actionsBottom);
  });
});
