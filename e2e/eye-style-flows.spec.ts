/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { openAccordion } from './support/accordion';
import { TOO_LONG } from './support/content';
import { applyPair, contentField, hexField, showCurrent } from './support/dot-shape';
import { download, previewMarkup } from './support/download';
import {
  applyPupil,
  chooseEyes,
  frameRadio,
  pupilGroup,
  pupilHex,
  pupilRadio,
  samePupilAsModule,
} from './support/eyes';

/*
 * eye-style spec §5 AC-03…AC-07, AC-11 through the real page (screens.md SCR-01 success ·
 * pupil-custom / pupil-follow, error · pupil-background, validation · invalid-hex, success ·
 * swapped / reset, editing · hex-draft, error · too-long). Dragging in the native system colour
 * picker stays a manual check. Against the production build.
 */

const CONTENT = 'https://example.com';
const PUPIL = '#c8553d';
const FORMAT = 'Enter 3 or 6 hex digits, with or without #, like #ff6633.';
const SAME = 'Module and background colors must be different.';
const PUPIL_BG = 'Pupil and background colors must be different.';
const TOO_LONG_TEXT = 'Text is too long for a QR code. Shorten it to update the code.';

interface Layers {
  readonly background: string;
  readonly dots: string;
  readonly frames: string;
  readonly pupils: string;
}

/** The fill of each layer of a preview: background rect, dots, frames, pupils. */
async function layers(page: Page, name = 'QR code for your text'): Promise<Layers> {
  const markup = await previewMarkup(page, name);
  const background = /<rect [^>]*fill="(#[0-9a-f]{6})"/.exec(markup)![1]!;
  const [dots, frames, pupils] = [...markup.matchAll(/<path fill="(#[0-9a-f]{6})"/g)].map(
    ([, fill]) => fill!,
  );
  return { background, dots: dots!, frames: frames!, pupils: pupils! };
}

async function slot(page: Page, field: ReturnType<typeof pupilHex>) {
  return page.locator(`[id="${await field.getAttribute('aria-describedby')}"]`);
}

function pupilSwatch(page: Page, name: string) {
  return pupilGroup(page).getByRole('radio', { name, exact: true });
}

async function typePupil(page: Page, text: string) {
  await pupilHex(page).fill(text);
  await pupilHex(page).press('Enter');
}

/** The distinct fill values of the SVG file a download gives now. */
async function svgFills(page: Page) {
  const svg = (await download(page, 'SVG')).bytes.toString('utf8');
  return [...new Set(svg.match(/fill="#[0-9a-f]{6}"/g))].map((f) => f.slice(6, 13)).sort();
}

test.beforeEach(async ({ page }) => {
  await page.goto('./');
  await showCurrent(page, CONTENT);
});

test.describe('AC-03: the pupil colour — custom or the module colour', () => {
  test('follows the module colour by default and changes with it', async ({ page }) => {
    await expect(samePupilAsModule(page)).toBeChecked();
    await expect(pupilHex(page)).toHaveValue('#000000');

    await page
      .getByRole('group', { name: 'Module color', exact: true })
      .getByRole('radio', { name: 'Plum #4b2a4f' })
      .check();

    expect(await layers(page)).toEqual({
      background: '#ffffff',
      dots: '#4b2a4f',
      frames: '#4b2a4f',
      pupils: '#4b2a4f',
    });
    await expect(samePupilAsModule(page)).toBeChecked();
    await expect(pupilHex(page)).toHaveValue('#4b2a4f');
  });

  test('a pupil swatch paints only the pupils; a module change leaves a custom pupil', async ({
    page,
  }) => {
    await pupilSwatch(page, 'Rust #9a3b12').check();
    expect(await layers(page)).toEqual({
      background: '#ffffff',
      dots: '#000000',
      frames: '#000000',
      pupils: '#9a3b12',
    });

    await applyPair(page, { module: '#9a3b12', background: '#ffffff' });

    expect((await layers(page)).pupils).toBe('#9a3b12');
    await expect(pupilSwatch(page, 'Rust #9a3b12')).toBeChecked();
    await expect(samePupilAsModule(page)).not.toBeChecked();
  });

  test('a typed code applies on Enter; "Same as module color" brings following back', async ({
    page,
  }) => {
    await typePupil(page, 'C8553D');
    await expect(pupilHex(page)).toHaveValue(PUPIL);
    expect((await layers(page)).pupils).toBe(PUPIL);
    expect(await svgFills(page)).toEqual(['#000000', PUPIL, '#ffffff'].sort());

    await samePupilAsModule(page).check();

    expect((await layers(page)).pupils).toBe('#000000');
    await expect(pupilHex(page)).toHaveValue('#000000');
    expect(await svgFills(page)).toEqual(['#000000', '#ffffff']);
  });

  test('while following, confirming the shown module colour changes nothing', async ({ page }) => {
    const before = await previewMarkup(page);
    await typePupil(page, '#000');

    await expect(pupilHex(page)).toHaveValue('#000000');
    await expect(samePupilAsModule(page)).toBeChecked();
    await expect(await slot(page, pupilHex(page))).toHaveText('');
    expect(await previewMarkup(page)).toBe(before);
  });

  test('the example code and the outdated code take the pupil colour too', async ({ page }) => {
    await contentField(page).fill('');
    await pupilSwatch(page, 'Olive #4a5a1c').check();
    expect((await layers(page, 'Example QR code')).pupils).toBe('#4a5a1c');

    await showCurrent(page, CONTENT);
    await contentField(page).fill(TOO_LONG);
    await pupilSwatch(page, 'Burgundy #7a1f2b').check();
    expect((await layers(page, 'Outdated QR code')).pupils).toBe('#7a1f2b');
  });
});

test.describe('AC-04: the pupil colour never equals the background', () => {
  test('"#FFFFFF" for the pupil on white is refused next to the pupil field; nothing changes', async ({
    page,
  }) => {
    await applyPupil(page, PUPIL);
    const before = await previewMarkup(page);

    await typePupil(page, '#FFFFFF');

    const pupilSlot = await slot(page, pupilHex(page));
    await expect(pupilSlot).toHaveText(PUPIL_BG);
    await expect(pupilSlot).toHaveAttribute('aria-live', 'polite');
    await expect(pupilHex(page)).not.toHaveAttribute('aria-invalid', 'true');
    await expect(pupilHex(page)).toHaveValue('#FFFFFF');
    expect(await previewMarkup(page)).toBe(before);
    expect(await svgFills(page)).toEqual(['#000000', PUPIL, '#ffffff'].sort());
  });

  test('a background equal to the custom pupil is refused next to the background field', async ({
    page,
  }) => {
    await applyPupil(page, PUPIL);
    const background = hexField(page, 'Background color');
    await background.fill(PUPIL);
    await background.press('Enter');

    await expect(await slot(page, background)).toHaveText(PUPIL_BG);
    expect((await layers(page)).background).toBe('#ffffff');

    // Any successful change of the pupil colour clears it.
    await pupilSwatch(page, 'Plum #4b2a4f').check();
    await expect(await slot(page, background)).toHaveText('');
  });

  test('a background that breaks both invariants explains only the module/background pair', async ({
    page,
  }) => {
    await applyPair(page, { module: '#2a1e16', background: '#ffffff' });
    // A swatch of the module colour makes the pupil custom (typing it would keep following, AC-03).
    await pupilSwatch(page, 'Espresso #2a1e16').check();
    await expect(samePupilAsModule(page)).not.toBeChecked();
    const background = hexField(page, 'Background color');
    await background.fill('#2a1e16');
    await background.press('Enter');

    await expect(await slot(page, background)).toHaveText(SAME);
  });
});

test.describe('AC-05: an invalid pupil code explains the format and changes nothing', () => {
  for (const text of ['orange', '#c8553dff', '#c855']) {
    test(`"${text}"`, async ({ page }) => {
      await applyPupil(page, PUPIL);
      const before = await previewMarkup(page);

      await typePupil(page, text);

      await expect(await slot(page, pupilHex(page))).toHaveText(FORMAT);
      await expect(pupilHex(page)).toHaveAttribute('aria-invalid', 'true');
      await expect(pupilHex(page)).toHaveValue(text);
      expect(await previewMarkup(page)).toBe(before);
      expect(await svgFills(page)).toEqual(['#000000', PUPIL, '#ffffff'].sort());
    });
  }
});

test.describe('AC-06: Swap colors with a pupil colour', () => {
  const swap = (page: Page) => page.getByRole('button', { name: 'Swap colors' }).click();

  test('(1) a following pupil takes the new module colour', async ({ page }) => {
    await swap(page);

    expect(await layers(page)).toEqual({
      background: '#000000',
      dots: '#ffffff',
      frames: '#ffffff',
      pupils: '#ffffff',
    });
    await expect(samePupilAsModule(page)).toBeChecked();
  });

  test('(2) a custom pupil that differs from the old module colour stays', async ({ page }) => {
    await applyPupil(page, PUPIL);
    await swap(page);

    expect(await layers(page)).toEqual({
      background: '#000000',
      dots: '#ffffff',
      frames: '#ffffff',
      pupils: PUPIL,
    });
  });

  test('(3) a custom pupil equal to the old module colour returns to following, silently; two swaps look as before', async ({
    page,
  }) => {
    // A custom pupil equal to the module colour: set while the modules differ, then modules back.
    await applyPair(page, { module: '#4b2a4f', background: '#ffffff' });
    await applyPupil(page, '#000000');
    await applyPair(page, { module: '#000000', background: '#ffffff' });
    await expect(samePupilAsModule(page)).not.toBeChecked();
    const before = await previewMarkup(page);

    await swap(page);
    expect((await layers(page)).pupils).toBe('#ffffff');
    await expect(samePupilAsModule(page)).toBeChecked();
    await expect(await slot(page, pupilHex(page))).toHaveText('');

    await swap(page);
    expect(await previewMarkup(page)).toBe(before);
    await expect(samePupilAsModule(page)).toBeChecked();
  });
});

test.describe('AC-07: Reset colors, and finishing a typed pupil code', () => {
  test('Reset applies a valid typed pupil code first, then returns everything to black on white', async ({
    page,
  }) => {
    await applyPair(page, { module: '#2a1e16', background: '#fde8d7' });
    await applyPupil(page, PUPIL);
    await chooseEyes(page, 'Circle', 'Rounded');
    await openAccordion(page, 'Colors');
    await pupilHex(page).fill('#7a1f2b');

    await page.getByRole('button', { name: 'Reset colors' }).click();

    expect(await layers(page)).toEqual({
      background: '#ffffff',
      dots: '#000000',
      frames: '#000000',
      pupils: '#000000',
    });
    await expect(samePupilAsModule(page)).toBeChecked();
    await openAccordion(page, 'Shapes');
    await expect(frameRadio(page, 'Circle')).toBeChecked();
    await expect(pupilRadio(page, 'Rounded')).toBeChecked();
  });

  test('a click on a shape applies a valid typed pupil code first, then the shape', async ({
    page,
  }) => {
    await pupilHex(page).fill('#4b2a4f');

    await openAccordion(page, 'Shapes');
    await frameRadio(page, 'Circle').click();

    await expect(frameRadio(page, 'Circle')).toBeChecked();
    expect((await layers(page)).pupils).toBe('#4b2a4f');
    expect(await previewMarkup(page)).toMatch(/a3\.5 3\.5/);
  });

  test('a click on a shape keeps an invalid typed pupil code with its explanation and still applies the shape', async ({
    page,
  }) => {
    await pupilHex(page).fill('orange');

    await openAccordion(page, 'Shapes');
    await pupilRadio(page, 'Circle').click();

    await expect(pupilRadio(page, 'Circle')).toBeChecked();
    await openAccordion(page, 'Colors');
    await expect(pupilHex(page)).toHaveValue('orange');
    await expect(await slot(page, pupilHex(page))).toHaveText(FORMAT);
    expect((await layers(page)).pupils).toBe('#000000');
  });

  test('Tab from the pupil field finishes typing', async ({ page }) => {
    await pupilHex(page).fill('#9a3b12');
    await pupilHex(page).press('Tab');

    await expect(page.getByRole('button', { name: 'Reset colors' })).toBeFocused();
    expect((await layers(page)).pupils).toBe('#9a3b12');
  });
});

test.describe('AC-11: too-long content', () => {
  test('changing the frame, the pupil and the pupil colour redraws the outdated code and adds no explanation', async ({
    page,
  }) => {
    await chooseEyes(page, 'Circle', 'Square');
    await contentField(page).fill(TOO_LONG);
    const stale = page.getByRole('img', { name: 'Outdated QR code', exact: true });
    await expect(stale).toBeVisible();

    await chooseEyes(page, 'Rounded', 'Circle');
    await openAccordion(page, 'Colors');
    await pupilSwatch(page, 'Rust #9a3b12').check();

    const markup = await previewMarkup(page, 'Outdated QR code');
    expect(markup).toMatch(/a1\.75 1\.75/);
    expect((await layers(page, 'Outdated QR code')).pupils).toBe('#9a3b12');
    await expect(page.getByText(TOO_LONG_TEXT)).toHaveCount(1);
    await expect(await slot(page, pupilHex(page))).toHaveText('');
    for (const format of ['SVG', 'PNG']) {
      await expect(
        page.getByRole('button', { name: `Download ${format}`, exact: true }),
      ).toHaveAttribute('aria-disabled', 'true');
    }

    // As soon as the content fits again, the current code appears with the chosen eyes.
    await contentField(page).fill(CONTENT);
    expect(await previewMarkup(page)).toMatch(/a1\.75 1\.75/);
    expect((await layers(page)).pupils).toBe('#9a3b12');
  });

  test('"no code" stays as it is when the eyes change', async ({ page }) => {
    await contentField(page).fill('');
    await contentField(page).fill(TOO_LONG);
    const none = page.getByRole('img', { name: 'No QR code', exact: true });
    await expect(none).toBeVisible();

    await chooseEyes(page, 'Circle', 'Circle');

    await expect(none).toBeVisible();
    await expect(page.getByText(TOO_LONG_TEXT)).toHaveCount(1);
  });
});
