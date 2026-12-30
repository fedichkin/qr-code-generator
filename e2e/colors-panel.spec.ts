/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { applyHex, colorGroup, FORMAT, hexField, hexSlot, picker } from './support/readability';

/*
 * c3-redesign T23 (visual check against the C3 mockup, screens.md «SwatchPicker»): how the «Colors»
 * panel is laid out, against the production build.
 */

const GROUPS = ['Module color', 'Background color', 'Pupil color'] as const;
type Group = (typeof GROUPS)[number];

/** The boxes of a group's parts, left to right as the mockup has them. */
async function boxes(page: Page, group: Group) {
  const root = colorGroup(page, group);
  const radios = await root.getByRole('radio').all();
  const parts = [root.locator('legend'), ...radios, picker(page, group), hexField(page, group)];
  const top = await page.evaluate(() => scrollY); // on the page: filling a field scrolls it
  return Promise.all(
    parts.map(async (part) => {
      const box = (await part.boundingBox())!;
      return { ...box, y: box.y + top };
    }),
  );
}

const middle = (box: { y: number; height: number }) => box.y + box.height / 2;

for (const width of [1024, 1280, 1440]) {
  test(`at ${width} px a color is one line: name, swatches, +, hex`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const lines: number[] = [];
    for (const group of GROUPS) {
      const line = await boxes(page, group);
      expect(line, group).toHaveLength(9);
      for (const [i, box] of line.entries()) {
        expect(Math.abs(middle(box) - middle(line[0]!)), `${group}, part ${i}`).toBeLessThan(2);
        if (i > 0) {
          const before = line[i - 1]!;
          expect(box.x, `${group}, part ${i}`).toBeGreaterThanOrEqual(before.x + before.width - 1);
        }
      }
      expect(line.at(-1)!.width).toBe(96);
      lines.push(middle(line[0]!));
    }
    expect(lines[1]! - lines[0]!, 'step between the lines').toBeLessThanOrEqual(66);
  });
}

test('at 360 px «+» and the hex field share the line under the swatches', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('./');
  for (const group of GROUPS) {
    const line = await boxes(page, group);
    const [plus, hex] = line.slice(-2);
    expect(Math.abs(middle(plus!) - middle(hex!)), group).toBeLessThan(2);
    expect(plus!.y, group).toBeGreaterThanOrEqual(line[1]!.y + line[1]!.height);
  }
});

for (const width of [360, 768, 1280]) {
  test(`at ${width} px an explanation takes only the room kept for it`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    const next = () => boxes(page, 'Background color');
    const before = await next();
    await applyHex(page, 'Module color', '12345g');
    const slot = await hexSlot(page, 'Module color');
    await expect(slot).toHaveText(FORMAT);
    expect(await next()).toEqual(before);
    expect(await slot.evaluate((p) => p.scrollHeight - p.clientHeight)).toBe(0);
  });
}

test('«Same as module color» and «Hex code» are read, not shown; the tooltip names the first', async ({
  page,
}) => {
  await page.goto('./');
  const pupil = colorGroup(page, 'Pupil color');
  const same = pupil.getByRole('radio', { name: 'Same as module color', exact: true });
  await expect(same).toBeChecked();
  await expect(pupil.getByTitle('Same as module color')).toHaveCount(1);
  for (const text of ['Same as module color', 'Hex code']) {
    const box = (await pupil.getByText(text, { exact: true }).boundingBox())!;
    expect(box.width * box.height, text).toBeLessThanOrEqual(1);
  }
});

test('«+» shows the focus of the color picker under it', async ({ page }) => {
  await page.goto('./');
  await colorGroup(page, 'Module color').getByRole('radio').first().focus();
  await page.keyboard.press('Tab');
  await expect(picker(page, 'Module color')).toBeFocused();
  const outline = await picker(page, 'Module color').evaluate(
    (input) => getComputedStyle(input.nextElementSibling!).outlineStyle,
  );
  expect(outline).toBe('solid');
});

test('«Reset colors» and «Swap colors» are as wide as their text', async ({ page }) => {
  await page.goto('./');
  for (const name of ['Reset colors', 'Swap colors']) {
    const box = (await page.getByRole('button', { name }).boundingBox())!;
    expect(box.width, name).toBeLessThan(150);
    expect(box.height, name).toBeGreaterThanOrEqual(44);
  }
});

test('forced colors leave the swatches and the summary dots their own colors (review F6)', async ({
  page,
}) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto('./');
  const swatch = (group: Group, name: RegExp) =>
    colorGroup(page, group)
      .getByRole('radio', { name })
      .evaluate((radio) => getComputedStyle(radio.nextElementSibling!, '::before').backgroundColor);
  expect(await swatch('Module color', /^Burgundy/)).toBe('rgb(122, 31, 43)');
  expect(await swatch('Pupil color', /^Same/)).toBe('rgb(0, 0, 0)');
  await applyHex(page, 'Module color', '#ff6b35');
  const dots = await page
    .locator('[data-color]')
    .evaluateAll((all) => all.map((dot) => getComputedStyle(dot).backgroundColor));
  expect(dots).toEqual(['rgb(255, 107, 53)', 'rgb(255, 255, 255)', 'rgb(255, 107, 53)']);
});

test.describe('with WCAG 1.4.12 text spacing (review G5)', () => {
  // The override is injected as a <style> tag, which the page's CSP would refuse.
  test.use({ bypassCSP: true });

  for (const width of [1024, 1100, 1280]) {
    test(`at ${width} px no group name reaches its first option, and no line moves`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('./');
      for (const [accordion, groups] of [
        ['Colors', GROUPS],
        ['Shapes', ['Dot shape', 'Frame shape', 'Pupil shape']],
      ] as const) {
        await openAccordion(page, accordion);
        const look = () =>
          Promise.all(
            groups.map((name) =>
              page.getByRole('group', { name, exact: true }).evaluate((group) => {
                const text = document.createRange();
                text.selectNodeContents(group.querySelector('legend')!);
                const name = text.getBoundingClientRect();
                const option = group.querySelector('input')!.getBoundingClientRect();
                return {
                  gap: option.left - name.right,
                  above: name.top - option.top,
                  below: option.bottom - name.bottom,
                  height: group.getBoundingClientRect().height,
                };
              }),
            ),
          );
        const before = await look();
        const spacing = await page.addStyleTag({
          content: '* { letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }',
        });
        for (const [i, now] of (await look()).entries()) {
          expect(now.gap, groups[i]).toBeGreaterThanOrEqual(0);
          expect(now.above, `${groups[i]}: top`).toBeGreaterThanOrEqual(-1);
          expect(now.below, `${groups[i]}: bottom`).toBeGreaterThanOrEqual(-1);
          expect(now.height, `${groups[i]}: height`).toBe(before[i]!.height);
        }
        await spacing.evaluate((tag) => (tag as HTMLStyleElement).remove());
      }
    });
  }
});
