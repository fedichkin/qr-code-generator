import { expect, test, type Page } from '@playwright/test';
import {
  download,
  moduleMatrix,
  pixelColours,
  previewMarkup,
  statusLine,
  svgModules,
  type ColourPair,
} from './support/download';
import { TEXT, TITLE, applyHex, warningItems } from './support/readability';

/*
 * readability-warning spec §5 AC-04: the warning never blocks a download, and the files are the
 * preview — no warning text or mark. Against the production build.
 */

const CONTENT = 'https://example.com';

async function showCurrent(page: Page) {
  await page.goto('./');
  await page.getByRole('textbox', { name: 'Text or link' }).fill(CONTENT);
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
}

const WARNING_WORDS = [TITLE, ...Object.values(TEXT), 'scanner', 'readab', 'warning'];

for (const [name, pair, apply, reasons] of [
  [
    'AC-01 colors: #fbe1e1 on #fff6dc',
    { module: '#fbe1e1', background: '#fff6dc' },
    async (page: Page) => {
      await applyHex(page, 'Background color', '#fff6dc');
      await applyHex(page, 'Module color', '#fbe1e1');
    },
    [TEXT.moduleDarker],
  ],
  [
    'AC-02 colors: Swap colors',
    { module: '#ffffff', background: '#000000' },
    async (page: Page) => {
      await page.getByRole('button', { name: 'Swap colors' }).click();
    },
    [TEXT.inversion],
  ],
] as const satisfies readonly (readonly [
  string,
  ColourPair,
  (page: Page) => Promise<void>,
  readonly string[],
])[]) {
  test(`AC-04: SVG and PNG download with the warning shown, unchanged: ${name}`, async ({
    page,
  }) => {
    await showCurrent(page);
    await apply(page);
    await expect(warningItems(page)).toHaveText([...reasons]);
    const markup = await previewMarkup(page);
    const preview = await svgModules(page, markup, pair);

    // No confirmation: the click starts the download straight away, the status line as in step 3.
    const svg = (await download(page, 'SVG')).bytes.toString('utf8');
    await expect(await statusLine(page)).toHaveText('SVG download started.');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    // The file is the preview markup plus only the export size on the root (step 3).
    expect(svg.replace(/^(<svg[^>]*?) width="\d+" height="\d+"/m, '$1')).toContain(markup);
    for (const word of WARNING_WORDS) expect(svg.toLowerCase()).not.toContain(word.toLowerCase());
    expect((await svgModules(page, svg, pair)).matrix).toEqual(preview.matrix);

    const png = (await download(page, 'PNG')).bytes;
    await expect(await statusLine(page)).toHaveText('PNG download started.');
    expect([...pixelColours(png)].sort()).toEqual(
      [`${pair.module}ff`, `${pair.background}ff`].sort(),
    );
    expect(moduleMatrix(png, preview.modules, pair)).toEqual(preview.matrix);

    // The banner is the same after the downloads.
    await expect(warningItems(page)).toHaveText([...reasons]);
  });
}
