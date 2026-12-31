/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';

/*
 * c3-redesign T24 (visual check against the C3 mockup, screens.md «ShapeOption»): how the «Shapes»
 * panel is laid out, against the production build.
 */

const GROUPS = ['Dot shape', 'Frame shape', 'Pupil shape'] as const;
const group = (page: Page, name: string) => page.getByRole('group', { name, exact: true });
const middle = (box: { y: number; height: number }) => box.y + box.height / 2;

/** What marks a pill as chosen, and its size. */
const pills = (page: Page, name: string) =>
  group(page, name)
    .locator('label')
    .evaluateAll((labels) =>
      labels.map((label) => {
        const { width, height } = label.getBoundingClientRect();
        return { border: getComputedStyle(label).borderTopWidth, width, height };
      }),
    );

for (const width of [1024, 1280]) {
  test(`at ${width} px a group is one line: name, three pills; 56 px apart`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    await openAccordion(page, 'Shapes');
    const lines: number[] = [];
    for (const name of GROUPS) {
      const title = (await group(page, name).getByRole('heading', { name }).boundingBox())!;
      for (const pill of await group(page, name).locator('label').all()) {
        const box = (await pill.boundingBox())!;
        expect(Math.abs(middle(box) - middle(title)), name).toBeLessThan(2);
        expect(box.x, name).toBeGreaterThan(title.x + title.width);
      }
      lines.push(middle(title));
    }
    expect(lines[1]! - lines[0]!).toBeCloseTo(56, 0);
    expect(lines[2]! - lines[1]!).toBeCloseTo(56, 0);
  });
}

test('the thumbnails are 18 px and «Corner eyes» is only read', async ({ page }) => {
  await page.goto('./');
  await openAccordion(page, 'Shapes');
  for (const name of GROUPS) {
    for (const svg of await group(page, name).locator('svg').all()) {
      const box = (await svg.boundingBox())!;
      expect([box.width, box.height], name).toEqual([18, 18]);
    }
  }
  const heading = page.getByRole('heading', { level: 4, name: 'Corner eyes' });
  const box = (await heading.boundingBox())!;
  expect(box.width * box.height).toBeLessThanOrEqual(1);
});

for (const forcedColors of ['none', 'active'] as const) {
  test(`the chosen pill has a 2 px border and keeps its size, forced colors: ${forcedColors}`, async ({
    page,
  }) => {
    await page.emulateMedia({ forcedColors });
    await page.goto('./');
    await openAccordion(page, 'Shapes');
    const before = await pills(page, 'Dot shape');
    expect(before.map(({ border }) => border)).toEqual(['2px', '1px', '1px']);
    await group(page, 'Dot shape').getByRole('radio', { name: 'Circle' }).check();
    const after = await pills(page, 'Dot shape');
    expect(after.map(({ border }) => border)).toEqual(['1px', '1px', '2px']);
    after.forEach((pill, i) => {
      expect(pill.width).toBeCloseTo(before[i]!.width, 1);
      expect(pill.height).toBeCloseTo(before[i]!.height, 1);
    });
  });
}
