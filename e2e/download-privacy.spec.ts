/// <reference lib="dom" />
import { expect, test, type Page } from '@playwright/test';
import { download } from './support/download';

/*
 * spec §5 AC-06 + sad §10 QG-3: a downloaded file carries nothing of the content — not in its name,
 * its blob address, its bytes or its metadata — and downloading touches neither the network nor
 * any storage. The browser's download history itself is a manual check before ship (spec §7).
 */
const SECRET = 'https://example.com/private?token=s3cr3t-🔑&a=b';
const FRAGMENTS = ['token', 's3cr3t', 'private', 'example.com', '🔑'];
const BLOB_URL =
  /^blob:http:\/\/localhost:\d+\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** Every way the content or a fragment of it could appear in text. */
function leaks(text: string): string[] {
  const needles = [SECRET, ...FRAGMENTS].flatMap((value) => [
    value,
    encodeURIComponent(value),
    encodeURI(value),
    Buffer.from(value).toString('base64'),
  ]);
  return [...new Set(needles)].filter((needle) => text.includes(needle));
}

/** Chunk types of a PNG file, in order. */
function pngChunks(bytes: Buffer): string[] {
  const types: string[] = [];
  let offset = 8; // signature
  while (offset < bytes.length) {
    const length = bytes.readUInt32BE(offset);
    types.push(bytes.toString('latin1', offset + 4, offset + 8));
    offset += 12 + length;
  }
  return types;
}

function field(page: Page) {
  return page.getByRole('textbox', { name: 'Text or link' });
}

test('AC-06: names, blob address, file bytes, storage, network and CSP carry nothing of the content', async ({
  page,
}) => {
  const cspMessages: string[] = [];
  page.on('console', (message) => {
    if (/Content.Security.Policy/i.test(message.text())) cspMessages.push(message.text());
  });
  await page.goto('./', { waitUntil: 'load' });
  const address = page.url();
  await field(page).fill(SECRET);
  await expect(page.getByRole('img', { name: 'QR code for your text', exact: true })).toBeVisible();
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));

  const svg = await download(page, 'SVG');
  const png = await download(page, 'PNG');
  const again = await download(page, 'SVG');

  expect(svg.download.suggestedFilename()).toBe('qr-code.svg');
  expect(png.download.suggestedFilename()).toBe('qr-code.png');

  const urls = [svg, png, again].map(({ download: file }) => file.url());
  for (const url of urls) {
    expect(url).toMatch(BLOB_URL);
    expect(leaks(url)).toEqual([]);
  }
  expect(new Set(urls).size).toBe(3);

  const svgText = svg.bytes.toString('utf8');
  expect(leaks(svgText)).toEqual([]);
  expect([...new Set([...svgText.matchAll(/<(\w+)/g)].map(([, tag]) => tag))].sort()).toEqual([
    'path',
    'rect',
    'svg',
  ]);

  const chunks = pngChunks(png.bytes);
  expect(chunks[0]).toBe('IHDR');
  expect(chunks.at(-1)).toBe('IEND');
  expect(chunks.filter((type) => ['tEXt', 'iTXt', 'zTXt', 'eXIf'].includes(type))).toEqual([]);
  expect(leaks(png.bytes.toString('latin1'))).toEqual([]);

  expect(requests.filter((url) => !/^(blob|data):/.test(url))).toEqual([]);
  expect(cspMessages).toEqual([]);
  expect(page.url()).toBe(address);
  expect(
    await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length })),
  ).toEqual({ local: 0, session: 0 });
});
