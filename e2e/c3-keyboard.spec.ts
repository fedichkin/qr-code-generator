/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { accordionHeader } from './support/accordion';
import { showCurrent } from './support/dot-shape';

/*
 * c3-redesign spec §5 AC-13: the whole page from the keyboard, on a desktop and on a phone, with the
 * same stops in the same order (screens.md SCR-01 «Фокус і зчитувач»).
 */

/** The focused stop: the group it is in, and its own name. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLInputElement;
    if (el === document.body) return 'page';
    const group = el.closest('fieldset')?.querySelector('legend')?.textContent;
    if (group) return `${group}: ${el.type}`;
    return el.getAttribute('aria-label') ?? el.labels?.[0]?.textContent ?? el.textContent!;
  });

const COLORS = [
  'Module color: radio',
  'Module color: color',
  'Module color: text',
  'Background color: radio',
  'Background color: color',
  'Background color: text',
  'Pupil color: radio',
  'Pupil color: color',
  'Pupil color: text',
  'Reset colors',
  'Swap colors',
];
const SHAPES = ['Dot shape: radio', 'Frame shape: radio', 'Pupil shape: radio'];
const TOP = ['Text or link', 'Download PNG', 'Download SVG'];

async function walk(page: Page) {
  await page.evaluate(() => {
    (document.activeElement as HTMLElement).blur();
    scrollTo(0, 0);
  });
  await page.getByRole('textbox', { name: 'Text or link' }).focus();
  const stops = [await focused(page)];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const stop = await focused(page);
    if (stop === 'page' || stop === stops[0]) break;
    stops.push(stop.replace(/^(Colors|Shapes) .*/, '$1'));
  }
  return stops;
}

for (const viewport of [
  { width: 360, height: 640 },
  { width: 1280, height: 800 },
]) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    test('Tab goes field → PNG → SVG → «Colors» → its groups → «Shapes» → its groups, each once', async ({
      page,
    }) => {
      await page.goto('./');
      await showCurrent(page, 'https://example.com');
      expect(await walk(page)).toEqual([...TOP, 'Colors', ...COLORS, 'Shapes']);

      await accordionHeader(page, 'Shapes').focus();
      await page.keyboard.press('Enter');
      expect(await walk(page)).toEqual([...TOP, 'Colors', 'Shapes', ...SHAPES]);

      await accordionHeader(page, 'Shapes').focus();
      await page.keyboard.press('Space');
      expect(await walk(page)).toEqual([...TOP, 'Colors', 'Shapes']);
    });

    test('every stop shows a focus ring of at least 3:1 to what is around it', async ({ page }) => {
      await page.goto('./');
      await showCurrent(page, 'https://example.com');
      await page.getByRole('textbox', { name: 'Text or link' }).focus();
      const seen: string[] = [];
      // Once with «Colors» open, then «Shapes»: its header again and the groups under it.
      for (let i = 0; i < 20; i++) {
        if (i === 16) {
          await accordionHeader(page, 'Shapes').focus();
          await page.keyboard.press('Enter');
          await expect(accordionHeader(page, 'Shapes')).toHaveAttribute('aria-expanded', 'true');
        }
        const name = await focused(page);
        seen.push(name.replace(/^(Colors|Shapes) .*/, '$1'));
        const ring = await page.evaluate(async () => {
          // The content card fades its halo in.
          await Promise.all(document.getAnimations().map((animation) => animation.finished));
          const el = document.activeElement!;
          const label = el.matches('[type="radio"]')
            ? (el.closest('label') ??
              el.parentElement!.querySelector(`label[for="${el.id}"]`) ??
              el)
            : el;
          const luminance = (color: string) => {
            const [r, g, b] = color
              .match(/[\d.]+/g)!
              .slice(0, 3)
              .map((v) => Number(v) / 255)
              .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
            return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
          };
          const behind = (el: Element) => {
            let around = el.parentElement;
            while (around && /, 0\)$|transparent/.test(getComputedStyle(around).backgroundColor)) {
              around = around.parentElement;
            }
            return getComputedStyle(around ?? document.body).backgroundColor;
          };
          // The ring is an outline or a solid halo of the control, its visible card or the panel
          // around it; the best one counts.
          let best: { contrast: number; color: string; back: string } | null = null;
          for (let el: Element | null = label; el; el = el.parentElement) {
            const s = getComputedStyle(el);
            const halo = /(rgba?\([^)]+\)) 0px 0px 0px (\d+)px/.exec(s.boxShadow);
            const rings = [
              s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 && s.outlineColor,
              halo && Number(halo[2]) >= 2 && halo[1]!,
            ];
            for (const color of rings) {
              if (!color || /, 0\)$/.test(color)) continue;
              const back = behind(el);
              const [a, b] = [luminance(color), luminance(back)].sort((x, y) => y - x);
              const contrast = (a! + 0.05) / (b! + 0.05);
              if (!best || contrast > best.contrast) best = { contrast, color, back };
            }
          }
          return best;
        });
        expect(ring, `${name}: a ring`).not.toBeNull();
        expect(ring!.contrast, `${name}: ${ring!.color} on ${ring!.back}`).toBeGreaterThanOrEqual(
          3,
        );
        await page.keyboard.press('Tab');
      }
      expect(seen).toEqual([...TOP, 'Colors', ...COLORS, 'Shapes', 'Shapes', ...SHAPES]);
    });
  });
}

test('headers say their summary and state; arrows stay inside a group', async ({ page }) => {
  await page.goto('./');
  await showCurrent(page, 'https://example.com');
  const colors = accordionHeader(page, 'Colors');
  await expect(colors).toHaveAccessibleName('Colors Black, White, Same as module color');
  await expect(colors).toHaveAttribute('aria-expanded', 'true');
  await expect(accordionHeader(page, 'Shapes')).toHaveAttribute('aria-expanded', 'false');

  await colors.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowRight');
  expect(await focused(page)).toBe('Module color: radio');
  await expect(colors).toHaveAccessibleName('Colors Espresso, White, Same as module color');
  await page.keyboard.press('ArrowLeft');
  await expect(colors).toHaveAccessibleName('Colors Black, White, Same as module color');
});

test('the headings go 1, 2, 3 and 4, 5 inside «Shapes», the warning at level 2', async ({
  page,
}) => {
  await page.goto('./');
  await showCurrent(page, 'https://example.com');
  await page.getByRole('button', { name: 'Swap colors' }).click();
  await accordionHeader(page, 'Shapes').click();
  const headings = await page
    .getByRole('heading')
    .evaluateAll((all) =>
      all.map(
        (h) =>
          `${h.tagName} ${h.querySelector('button')?.firstChild?.textContent ?? h.textContent}`,
      ),
    );
  expect(headings).toEqual([
    'H1 Make a QR code',
    'H2 Some scanners may not read this code',
    'H2 Pick a look',
    'H3 Colors',
    'H3 Shapes',
    'H4 Dot shape',
    'H4 Corner eyes',
    'H5 Frame shape',
    'H5 Pupil shape',
  ]);
});
