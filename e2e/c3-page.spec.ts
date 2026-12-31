/// <reference lib="dom" />
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { openAccordion, type AccordionName } from './support/accordion';
import { showCurrent } from './support/dot-shape';
import { expectBar, scrollSquareBottomTo } from './support/preview-bar';
import { warningRegion } from './support/readability';

/*
 * c3-redesign spec §5 AC-01, AC-02, AC-12 and §6 «Доступність», «Стабільність під час завантаження»:
 * the C3 page as it opens, against the production build.
 */

const PHONE = { width: 360, height: 640 };
const DESKTOP = { width: 1280, height: 800 };

const parts = (page: Page) => ({
  title: page.getByRole('heading', { level: 1, name: 'Make a QR code', exact: true }),
  lead: page.getByText(
    'Paste a link or fill in a form, pick a look, download. Free, private, no sign-up.',
    { exact: true },
  ),
  field: page.getByRole('textbox', { name: 'Text or link' }),
  code: page.getByRole('img', { name: 'Example QR code', exact: true }),
  caption: page.getByText('Download', { exact: true }),
  png: page.getByRole('button', { name: 'Download PNG', exact: true }),
  look: page.getByRole('heading', { level: 2, name: 'Pick a look', exact: true }),
  colors: page.getByRole('heading', { level: 3, name: /^Colors / }),
  shapes: page.getByRole('heading', { level: 3, name: /^Shapes / }),
  privacy: page.getByText('Runs in your browser. Nothing is uploaded.', { exact: true }),
});

test.describe('phone 360×640', () => {
  test.use({ viewport: PHONE });

  test('stands in one column in the order of AC-02, and never scrolls sideways', async ({
    page,
  }) => {
    await page.goto('./');
    let bottom = 0;
    for (const [name, part] of Object.entries(parts(page))) {
      const box = (await part.boundingBox())!;
      expect(box.y, `${name} below the part before it`).toBeGreaterThanOrEqual(bottom);
      bottom = box.y + 1;
    }
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      ),
    ).toBe(0);
  });
});

test.describe('desktop', () => {
  for (const width of [768, 1280]) {
    test(`at ${width} px the card is on the left, «Pick a look» on the right, both under the hero (AC-01)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('./');
      const card = (await page.getByRole('region', { name: 'Preview' }).boundingBox())!;
      const look = (await parts(page).look.boundingBox())!;
      const field = (await parts(page).field.boundingBox())!;
      const heroBottom = await parts(page).title.evaluate((title) => {
        let hero: Element = title;
        while (hero.parentElement!.tagName !== 'MAIN') hero = hero.parentElement!;
        return hero.getBoundingClientRect().bottom;
      });
      expect(card.x + card.width).toBeLessThan(look.x);
      expect(card.y).toBeGreaterThan(field.y + field.height);
      expect(card.y, 'the card reaches up onto the hero').toBe(heroBottom - 48);
      expect(look.y, 'the heading is below the hero').toBeGreaterThan(heroBottom);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        ),
      ).toBe(0);
    });
  }
});

test('has nothing of the later steps, on screen or in the accessibility tree (AC-01)', async ({
  page,
}) => {
  await page.goto('./');
  for (const name of [/^Logo/, /^Frame$/, /size for print/i, /copy image/i, /share/i, /wi-fi/i]) {
    await expect(page.getByRole('button', { name })).toHaveCount(0);
    await expect(page.getByRole('heading', { name })).toHaveCount(0);
  }
  await expect(page.getByText(/available space|Українська|Classic/)).toHaveCount(0);
  await expect(page.getByRole('tab')).toHaveCount(0);
  await expect(page.getByRole('combobox')).toHaveCount(0);
});

test('sets text in Onest and headings in Unbounded, really loaded (AC-01)', async ({ page }) => {
  await page.goto('./');
  await page.evaluate(() => document.fonts.ready);
  const family = (locator: ReturnType<Page['locator']>) =>
    locator.evaluate((el) => getComputedStyle(el).fontFamily.split(',')[0]!.replace(/["']/g, ''));
  expect(await family(parts(page).title)).toBe('Unbounded');
  expect(await family(parts(page).look)).toBe('Unbounded');
  expect(await family(parts(page).lead)).toBe('Onest');
  expect(await family(parts(page).png)).toBe('Onest');
  const loaded = await page.evaluate(() =>
    [...document.fonts]
      .filter((f) => f.status === 'loaded')
      .map((f) => f.family.replace(/["']/g, '')),
  );
  expect(new Set(loaded)).toEqual(new Set(['Onest', 'Unbounded']));
});

for (const viewport of [PHONE, DESKTOP]) {
  test.describe(`${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport });

    for (const delay of [0, 600]) {
      test(`CLS ≤ 0.05 from navigation until the fonts are in${delay ? ', when they come late' : ''}`, async ({
        page,
      }) => {
        // Service workers aside, the fonts are the only files that may come after the first paint.
        await page.route('**/*.woff2', async (route) => {
          await new Promise((resolve) => setTimeout(resolve, delay));
          await route.continue();
        });
        await page.goto('./', { waitUntil: 'commit' });
        await expect(parts(page).code).toBeVisible();
        const shift = await page.evaluate(async () => {
          let total = 0;
          const add = (list: PerformanceEntryList) => {
            for (const entry of list as unknown as { value: number }[]) total += entry.value;
          };
          const observer = new PerformanceObserver((list) => add(list.getEntries()));
          observer.observe({ type: 'layout-shift', buffered: true });
          await document.fonts.ready;
          await new Promise((resolve) => setTimeout(resolve, 300));
          add(observer.takeRecords());
          return {
            total,
            fonts: [...document.fonts].filter((f) => f.status === 'loaded').length,
          };
        });
        console.log(`load CLS ${viewport.width}, fonts +${delay} ms: ${shift.total.toFixed(4)}`);
        expect(shift.fonts, 'both Latin fonts are in').toBeGreaterThanOrEqual(2);
        expect(shift.total).toBeLessThanOrEqual(0.05);
      });
    }

    for (const open of ['Colors', 'Shapes'] as AccordionName[]) {
      for (const warned of [false, true]) {
        test(`axe: 0 serious or critical with «${open}» open${warned ? ' and a warning' : ''}`, async ({
          page,
        }) => {
          await page.goto('./');
          await showCurrent(page, 'https://example.com');
          if (warned) {
            await page.getByRole('button', { name: 'Swap colors' }).click();
            await expect(warningRegion(page)).toBeVisible();
          }
          await openAccordion(page, open);
          await parts(page).field.blur();
          if (viewport === PHONE) {
            await scrollSquareBottomTo(page, -100);
            await expectBar(page, 'shown');
          }
          const { violations } = await new AxeBuilder({ page }).analyze();
          expect(
            violations
              .filter((v) => v.impact === 'serious' || v.impact === 'critical')
              .map((v) => `${v.impact} ${v.id}: ${v.nodes.map((n) => n.html).join(' ')}`),
          ).toEqual([]);
        });
      }
    }
  });
}

test.describe('the shell has the sizes of the C3 mockup', () => {
  const box = async (locator: ReturnType<Page['locator']>) => (await locator.boundingBox())!;

  test('at 1280 px the content takes x 100…1180', async ({ page }) => {
    await page.setViewportSize(DESKTOP);
    await page.goto('./');
    const card = await box(page.getByRole('region', { name: 'Preview' }));
    const title = await box(parts(page).title);
    const header = await box(parts(page).colors);
    expect(title.x).toBeCloseTo(100, 0);
    expect(card.x).toBeCloseTo(100, 0);
    // The heading lies inside the 1 px border of the accordion.
    expect(header.x + header.width + 1).toBeCloseTo(1180, 0);
  });

  for (const viewport of [PHONE, DESKTOP]) {
    test(`title, chevron, open panel and privacy line, ${viewport.width} px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('./');
      const title = await box(parts(page).title);
      const lead = await box(parts(page).lead);
      expect(lead.y - title.y - title.height).toBeCloseTo(6, 0);

      const button = parts(page).colors.getByRole('button');
      expect((await box(button.locator('svg'))).width).toBe(18);
      const panel = page.getByRole('region', { name: /^Colors/ });
      expect(await panel.evaluate((p) => getComputedStyle(p).borderTopWidth)).toBe('0px');

      const privacy = parts(page).privacy;
      expect(await privacy.evaluate((p) => getComputedStyle(p).fontSize)).toBe('14px');
      expect((await box(privacy.locator('svg'))).width).toBe(16);
    });
  }

  test('on a phone «Pick a look» stands 92 px under the card', async ({ page }) => {
    await page.setViewportSize(PHONE);
    await page.goto('./');
    const card = await box(page.getByRole('region', { name: 'Preview' }));
    const look = await box(parts(page).look);
    expect(look.y - card.y - card.height).toBeCloseTo(92, 0);
  });
});
