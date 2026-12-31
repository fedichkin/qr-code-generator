import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_CONTENT_BYTES } from '@/core/qr';
import { saveBlob } from '@/features/download-qr/browserDownload';
import { App } from './App';

vi.mock('@/features/download-qr/browserDownload', () => ({
  saveBlob: vi.fn(),
  rasterizePng: vi.fn(),
}));

const TOO_LONG_TEXT = 'Text is too long for a QR code. Shorten it to update the code.';

function field() {
  return screen.getByRole('textbox', { name: 'Text or link' });
}

function previewSvg(name: string) {
  return screen.getByRole('img', { name }).querySelector('svg')?.outerHTML;
}

/** Opens the accordion the settings live in (c3-redesign AC-03); does nothing when it is open. */
function openAccordion(name: 'Colors' | 'Shapes') {
  const header = screen.getByRole('button', { name: new RegExp(`^${name}\\b`) });
  if (header.getAttribute('aria-expanded') !== 'true') fireEvent.click(header);
}

/** A settings group, with its accordion opened first. */
function settingsGroup(name: string) {
  openAccordion(/ shape$/.test(name) ? 'Shapes' : 'Colors');
  return screen.getByRole('group', { name });
}

function firePageshow(persisted: boolean) {
  act(() => {
    window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted }));
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App', () => {
  it('renders the page heading', () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: 'Make a QR code' })).toBeInTheDocument();
  });

  it('says under the heading what the page does (c3-redesign AC-01, spec §1)', () => {
    render(<App />);

    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading.nextElementSibling).toHaveTextContent(
      /^Paste a link or fill in a form, pick a look, download\. Free, private, no sign-up\.$/,
    );
  });

  it('keeps the phone order in the DOM: field → preview card → «Pick a look» → privacy line (c3-redesign AC-02)', () => {
    const { container } = render(<App />);
    const settings = container.querySelector('.settings');
    expect(settings).not.toBeNull();

    const order = [
      field(),
      screen.getByRole('img', { name: 'Example QR code' }),
      screen.getByRole('button', { name: 'Download PNG' }),
      screen.getByRole('button', { name: 'Download SVG' }),
      settings!,
      screen.getByRole('heading', { level: 2, name: 'Pick a look' }),
      screen.getByText('Runs in your browser. Nothing is uploaded.'),
    ];
    for (let i = 1; i < order.length; i++) {
      expect(
        order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
    // The code and the download actions share the preview card, a named region out of the Tab order.
    const card = screen.getByRole('region', { name: 'Preview' });
    expect(card).toHaveAttribute('tabindex', '-1');
    expect(card.contains(order[1]!) && card.contains(order[3]!)).toBe(true);
  });

  it('opens with an empty field and the dimmed example code (AC-03)', () => {
    render(<App />);

    expect(field()).toHaveValue('');
    expect(previewSvg('Example QR code')).toContain('<path');
    expect(field()).not.toHaveAttribute('aria-invalid');
  });

  it('redraws the current code after every typed character, without a button (AC-01, AC-02)', async () => {
    const user = userEvent.setup();
    render(<App />);
    const seen = new Set<string>();

    for (const char of 'https://a.b') {
      await user.type(field(), char);
      const svg = previewSvg('QR code for your text');
      expect(svg).toBeDefined();
      expect(seen.has(svg!)).toBe(false);
      seen.add(svg!);
    }
    // No button redraws the code: the only buttons on the page are the download actions (step
    // 3), the accordion headers (c3-redesign AC-13) and the color actions (step 4).
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'PNG',
      'SVG',
      expect.stringMatching(/^Colors /),
      'Reset colors',
      'Swap colors',
      expect.stringMatching(/^Shapes /),
    ]);
  });

  it('returns to the example code when everything is erased (AC-04)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'hi');

    await user.clear(field());

    expect(screen.getByRole('img', { name: 'Example QR code' })).toBeInTheDocument();
    expect(screen.queryByText(TOO_LONG_TEXT)).not.toBeInTheDocument();
  });

  it('shows the outdated code and the explanation after a too-long paste (AC-05, AC-07)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'hi');
    const current = previewSvg('QR code for your text');

    await user.paste('a'.repeat(MAX_CONTENT_BYTES));

    expect(previewSvg('Outdated QR code')).toBe(current);
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(field()).toHaveAccessibleDescription(TOO_LONG_TEXT);
    expect(field()).toHaveValue(`hi${'a'.repeat(MAX_CONTENT_BYTES)}`);
  });

  it('shows no code after a too-long paste into the empty field (AC-05b)', async () => {
    const user = userEvent.setup();
    render(<App />);
    field().focus();

    await user.paste('a'.repeat(MAX_CONTENT_BYTES + 1));

    expect(screen.getByRole('img', { name: 'No QR code' }).querySelector('svg')).toBeNull();
    expect(screen.getByText(TOO_LONG_TEXT)).toBeInTheDocument();
  });

  it('resets to an empty field and the example code on a back/forward restore (AC-10)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'secret');

    firePageshow(true);

    expect(field()).toHaveValue('');
    expect(screen.getByRole('img', { name: 'Example QR code' })).toBeInTheDocument();
  });

  it('keeps the content on an ordinary pageshow', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'kept');

    firePageshow(false);

    expect(field()).toHaveValue('kept');
  });

  it('stops listening for pageshow once unmounted', () => {
    const remove = vi.spyOn(window, 'removeEventListener');
    const { unmount } = render(<App />);

    unmount();

    expect(remove).toHaveBeenCalledWith('pageshow', expect.any(Function));
  });

  it('never touches storage or the address (AC-10)', async () => {
    const user = userEvent.setup();
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const pushState = vi.spyOn(history, 'pushState');
    const replaceState = vi.spyOn(history, 'replaceState');
    const href = location.href;
    render(<App />);

    await user.type(field(), 'private');

    expect(setItem).not.toHaveBeenCalled();
    expect(pushState).not.toHaveBeenCalled();
    expect(replaceState).not.toHaveBeenCalled();
    expect(location.href).toBe(href);
  });

  it.each([
    ['a script tag', '<script>window.__pwned = 1</script>'],
    ['an image with onerror', '<img src=x onerror="window.__pwned = 1">'],
    ['a closing svg and a new element', '</svg><img src=x onerror="window.__pwned = 1"><svg>'],
  ])('encodes %s as text: no markup reaches the page (spec §6.1)', async (_label, content) => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    const before = container.querySelectorAll('script, img, foreignObject').length;

    await user.click(field());
    await user.paste(content);

    expect(field()).toHaveValue(content);
    const preview = screen.getByRole('img', { name: 'QR code for your text' });
    expect(container.querySelectorAll('script, img, foreignObject')).toHaveLength(before);
    expect(preview.innerHTML).not.toContain('onerror');
    expect(preview.innerHTML).not.toContain('script');
    expect([...preview.querySelectorAll('svg *')].map((el) => el.tagName)).toEqual(
      expect.arrayContaining(['rect', 'path']),
    );
    expect(
      [...preview.querySelectorAll('svg *')].every((el) => ['rect', 'path'].includes(el.tagName)),
    ).toBe(true);
    expect((window as { __pwned?: number }).__pwned).toBeUndefined();
  });
});

describe('App download actions', () => {
  function downloadButtons() {
    return [
      screen.getByRole('button', { name: 'Download SVG' }),
      screen.getByRole('button', { name: 'Download PNG' }),
    ];
  }

  it('shows both actions unavailable with the type-first reason on opening (AC-04)', () => {
    render(<App />);

    for (const button of downloadButtons()) {
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveAccessibleDescription('Type some text first to download your code.');
    }
  });

  it('offers the same buttons once the content fits (AC-04)', async () => {
    const user = userEvent.setup();
    render(<App />);
    const [svgBefore] = downloadButtons();

    await user.type(field(), 'https://example.com');

    const [svg, png] = downloadButtons();
    expect(svg).toBe(svgBefore);
    expect(svg).not.toHaveAttribute('aria-disabled');
    expect(png).not.toHaveAttribute('aria-disabled');
  });

  it('gives the shorten reason after a too-long paste (AC-04)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(field());
    await user.paste('a'.repeat(MAX_CONTENT_BYTES + 1));

    for (const button of downloadButtons()) {
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).toHaveAccessibleDescription('Shorten the text to download your code.');
    }
  });

  it('confirms an SVG download next to the buttons (AC-07)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(field(), 'https://example.com');
    await user.click(screen.getByRole('button', { name: 'Download SVG' }));

    expect(saveBlob).toHaveBeenCalledWith(expect.any(Blob), 'qr-code.svg');
    expect(screen.getByText('SVG download started.', { selector: 'p' })).toBeVisible();
  });

  it('makes the actions unavailable again on a back/forward restore', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');

    firePageshow(true);

    for (const button of downloadButtons()) {
      expect(button).toHaveAttribute('aria-disabled', 'true');
    }
  });
});

describe('App colors (qr-colors)', () => {
  const group = (name: 'Module color' | 'Background color') => within(settingsGroup(name));
  const hexField = (name: 'Module color' | 'Background color') =>
    group(name).getByRole('textbox', { name: 'Hex code' });
  const fills = (svg: string | undefined) =>
    // Distinct fills in markup order: dots, eye frames and pupils are separate paths (dot-shape
    // ADR-0002) that share the module color unless the pupils get their own.
    [
      ...new Set(
        [...(svg ?? '').matchAll(/<(rect|path) [^>]*fill="(#[0-9a-f]{6})"/g)].map(
          ([, tag, fill]) => `${tag} ${fill}`,
        ),
      ),
    ];
  async function savedSvg() {
    const blob = vi.mocked(saveBlob).mock.lastCall?.[0];
    expect(blob).toBeInstanceOf(Blob);
    return blob!.text();
  }

  it('repaints the current code with a module swatch; the background stays (AC-01)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');

    await user.click(group('Module color').getByRole('radio', { name: 'Espresso #2a1e16' }));

    expect(fills(previewSvg('QR code for your text'))).toEqual(['rect #ffffff', 'path #2a1e16']);
  });

  it('repaints the dimmed example code too, before any text (AC-01)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(group('Module color').getByRole('radio', { name: 'Espresso #2a1e16' }));
    expect(fills(previewSvg('Example QR code'))).toContain('path #2a1e16');
  });

  it('repaints the outdated code after a too-long paste (AC-01)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(field());
    await user.paste('a'.repeat(MAX_CONTENT_BYTES + 1));
    await user.click(group('Background color').getByRole('radio', { name: 'Sage #e3eedb' }));
    expect(fills(previewSvg('Outdated QR code'))).toContain('rect #e3eedb');
  });

  it('turns the whole square, quiet zone included, to a background swatch (AC-03)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');

    await user.click(group('Background color').getByRole('radio', { name: 'Peach #fde8d7' }));

    const svg = previewSvg('QR code for your text');
    const side = /viewBox="0 0 (\d+) \1"/.exec(svg ?? '')?.[1];
    expect(svg).toContain(`<rect width="${side}" height="${side}" fill="#fde8d7"`);
    expect(fills(svg)).toEqual(['rect #fde8d7', 'path #000000']);
  });

  it('applies a typed code on pointerdown before the Download SVG click, without blur (AC-08)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.clear(hexField('Module color'));
    await user.type(hexField('Module color'), '#7a1f2b');
    const download = screen.getByRole('button', { name: 'Download SVG' });

    fireEvent.pointerDown(download);
    fireEvent.click(download);

    expect(saveBlob).toHaveBeenCalledWith(expect.any(Blob), 'qr-code.svg');
    expect(await savedSvg()).toContain('fill="#7a1f2b"');
  });

  it('downloads the last applied pair while "orange" waits in the field (AC-08)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(group('Background color').getByRole('radio', { name: 'Cream #fff6dc' }));
    await user.clear(hexField('Background color'));
    await user.type(hexField('Background color'), 'orange{Enter}');

    await user.click(screen.getByRole('button', { name: 'Download SVG' }));

    const svg = await savedSvg();
    expect(svg).toContain('fill="#fff6dc"');
    expect(svg).toContain('fill="#000000"');
    expect(hexField('Background color')).toHaveValue('orange');
  });

  it('keeps the download status line on Reset colors when the pair is already standard (AC-06)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(screen.getByRole('button', { name: 'Download SVG' }));
    expect(screen.getByText('SVG download started.', { selector: 'p' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Reset colors' }));

    expect(screen.getByText('SVG download started.', { selector: 'p' })).toBeVisible();
  });

  it('keeps the colors but clears the content on a back/forward restore (AC-11)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(group('Module color').getByRole('radio', { name: 'Plum #4b2a4f' }));

    firePageshow(true);

    expect(field()).toHaveValue('');
    expect(hexField('Module color')).toHaveValue('#4b2a4f');
    expect(fills(previewSvg('Example QR code'))).toContain('path #4b2a4f');
  });

  it('starts black on white on a fresh mount (AC-11)', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<App />);
    await user.click(group('Module color').getByRole('radio', { name: 'Plum #4b2a4f' }));
    unmount();

    render(<App />);

    expect(hexField('Module color')).toHaveValue('#000000');
    expect(hexField('Background color')).toHaveValue('#ffffff');
    expect(fills(previewSvg('Example QR code'))).toEqual(['rect #ffffff', 'path #000000']);
  });
});

describe('App dot shape (dot-shape)', () => {
  const shapes = () => within(settingsGroup('Dot shape'));
  const colorGroup = (name: 'Module color' | 'Background color') => within(settingsGroup(name));
  const hexField = (name: 'Module color' | 'Background color') =>
    colorGroup(name).getByRole('textbox', { name: 'Hex code' });
  /** The dot path: the first `<path>` of the preview — arcs only when the dots are not squares. */
  const dots = (name: string) => /<path [^>]*d="([^"]+)"/.exec(previewSvg(name) ?? '')![1]!;
  const distinctFills = (name: string) =>
    [...new Set((previewSvg(name) ?? '').match(/fill="#[0-9a-f]{6}"/g))].sort();

  it('sits in the settings area under Colors, after the download actions (c3-redesign AC-02)', () => {
    const { container } = render(<App />);
    const group = settingsGroup('Dot shape');
    const colors = screen.getByRole('heading', { level: 3, name: /^Colors / });

    expect(container.querySelector('.settings')?.contains(group)).toBe(true);
    expect(colors.compareDocumentPosition(group) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Download SVG' }).compareDocumentPosition(group) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('starts on Square with square dots (AC-01, AC-09)', () => {
    render(<App />);

    expect(shapes().getByRole('radio', { name: 'Square' })).toBeChecked();
    expect(dots('Example QR code')).not.toContain('a');
  });

  it('redraws the example code with circles before any text, in the same colours (AC-01)', async () => {
    const user = userEvent.setup();
    render(<App />);
    const fills = distinctFills('Example QR code');

    await user.click(shapes().getByRole('radio', { name: 'Circle' }));

    expect(shapes().getByRole('radio', { name: 'Circle' })).toBeChecked();
    expect(dots('Example QR code')).toMatch(/a\.5 \.5/);
    expect(distinctFills('Example QR code')).toEqual(fills);
  });

  it('redraws the current code with rounded squares and back to squares (AC-01)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    const square = previewSvg('QR code for your text');

    await user.click(shapes().getByRole('radio', { name: 'Rounded' }));
    expect(dots('QR code for your text')).toMatch(/a\.25 \.25/);

    await user.click(shapes().getByRole('radio', { name: 'Square' }));
    expect(previewSvg('QR code for your text')).toBe(square);
  });

  it('draws the outdated code in the chosen shape (AC-01)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(field());
    await user.paste('a'.repeat(MAX_CONTENT_BYTES + 1));

    await user.click(shapes().getByRole('radio', { name: 'Circle' }));

    expect(dots('Outdated QR code')).toMatch(/a\.5 \.5/);
  });

  it('keeps the shape through a swatch, Swap colors and Reset colors (AC-02)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(shapes().getByRole('radio', { name: 'Circle' }));

    await user.click(colorGroup('Module color').getByRole('radio', { name: 'Espresso #2a1e16' }));
    expect(dots('QR code for your text')).toMatch(/a\.5 \.5/);
    await user.click(screen.getByRole('button', { name: 'Swap colors' }));
    expect(dots('QR code for your text')).toMatch(/a\.5 \.5/);
    await user.click(screen.getByRole('button', { name: 'Reset colors' }));

    expect(shapes().getByRole('radio', { name: 'Circle' })).toBeChecked();
    expect(dots('QR code for your text')).toMatch(/a\.5 \.5/);
    expect(distinctFills('QR code for your text')).toEqual(['fill="#000000"', 'fill="#ffffff"']);
  });

  it('keeps the colours when the shape changes (AC-02)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(colorGroup('Background color').getByRole('radio', { name: 'Peach #fde8d7' }));

    await user.click(shapes().getByRole('radio', { name: 'Rounded' }));

    expect(distinctFills('QR code for your text')).toEqual(['fill="#000000"', 'fill="#fde8d7"']);
    expect(hexField('Background color')).toHaveValue('#fde8d7');
  });

  it('applies a typed valid hex code first, then the shape, on a click on a shape (AC-02)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.clear(hexField('Module color'));
    await user.type(hexField('Module color'), '#7a1f2b');

    await user.click(shapes().getByRole('radio', { name: 'Circle' }));

    expect(distinctFills('QR code for your text')).toEqual(['fill="#7a1f2b"', 'fill="#ffffff"']);
    expect(dots('QR code for your text')).toMatch(/a\.5 \.5/);
    expect(shapes().getByRole('radio', { name: 'Circle' })).toBeChecked();
  });

  it('applies a typed valid hex code before a pressed swatch that then matches it (c3-redesign review G3)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.clear(hexField('Background color'));
    await user.type(hexField('Background color'), '#7a1f2b');

    const burgundy = colorGroup('Module color').getByRole('radio', { name: 'Burgundy #7a1f2b' });
    await user.click(burgundy);

    expect(hexField('Background color')).toHaveValue('#7a1f2b');
    expect(hexField('Module color')).toHaveValue('#000000');
    expect(burgundy).not.toBeChecked();
    expect(screen.getByText('Module and background colors must be different.')).toBeVisible();
  });

  it('keeps an invalid typed code with its explanation and still applies the shape (AC-02)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.clear(hexField('Module color'));
    await user.type(hexField('Module color'), 'orange');

    await user.click(shapes().getByRole('radio', { name: 'Circle' }));

    expect(hexField('Module color')).toHaveValue('orange');
    expect(hexField('Module color')).toHaveAttribute('aria-invalid', 'true');
    expect(distinctFills('QR code for your text')).toEqual(['fill="#000000"', 'fill="#ffffff"']);
    expect(dots('QR code for your text')).toMatch(/a\.5 \.5/);
  });

  it('downloads the chosen shape', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(shapes().getByRole('radio', { name: 'Circle' }));

    await user.click(screen.getByRole('button', { name: 'Download SVG' }));

    const blob = vi.mocked(saveBlob).mock.lastCall![0];
    expect(await blob.text()).toContain('shape-rendering="geometricPrecision"');
  });

  it('clears the download confirmation on another shape, and keeps it on the same shape again', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(screen.getByRole('button', { name: 'Download SVG' }));
    expect(screen.getByText('SVG download started.', { selector: 'p' })).toBeVisible();

    await user.click(shapes().getByRole('radio', { name: 'Circle' }));

    expect(screen.queryByText('SVG download started.', { selector: 'p' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Download SVG' }));
    expect(screen.getByText('SVG download started.', { selector: 'p' })).toBeVisible();

    await user.click(shapes().getByRole('radio', { name: 'Circle' }));

    expect(screen.getByText('SVG download started.', { selector: 'p' })).toBeVisible();
  });

  it('keeps the shape but clears the content on a back/forward restore (AC-09)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(shapes().getByRole('radio', { name: 'Circle' }));

    firePageshow(true);

    expect(field()).toHaveValue('');
    expect(shapes().getByRole('radio', { name: 'Circle' })).toBeChecked();
    expect(dots('Example QR code')).toMatch(/a\.5 \.5/);
  });

  it('starts on Square again on a fresh mount and never touches storage, cookies or the address (AC-09)', async () => {
    const user = userEvent.setup();
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const pushState = vi.spyOn(history, 'pushState');
    const replaceState = vi.spyOn(history, 'replaceState');
    const href = location.href;
    const cookie = document.cookie;
    const { unmount } = render(<App />);
    await user.click(shapes().getByRole('radio', { name: 'Circle' }));
    unmount();

    render(<App />);

    expect(shapes().getByRole('radio', { name: 'Square' })).toBeChecked();
    expect(dots('Example QR code')).not.toContain('a');
    expect(setItem).not.toHaveBeenCalled();
    expect(pushState).not.toHaveBeenCalled();
    expect(replaceState).not.toHaveBeenCalled();
    expect(location.href).toBe(href);
    expect(document.cookie).toBe(cookie);
  });
});

describe('App corner eyes (eye-style)', () => {
  const frameGroup = () => within(settingsGroup('Frame shape'));
  const pupilGroup = () => within(settingsGroup('Pupil shape'));
  const pupilColor = () => within(settingsGroup('Pupil color'));
  /** The `<path>` elements of a preview: [dots, frames, pupils]. */
  const paths = (name: string) =>
    [...(previewSvg(name) ?? '').matchAll(/<path ([^>]*)d="([^"]+)"/g)].map(([, attrs, d]) => ({
      attrs: attrs!,
      d: d!,
    }));

  it('sits in the settings area after Dot shape and the download actions (c3-redesign AC-02)', () => {
    const { container } = render(<App />);
    const dotShape = settingsGroup('Dot shape');
    const eyes = screen.getByRole('region', { name: 'Corner eyes' });

    expect(container.querySelector('.settings')?.contains(eyes)).toBe(true);
    expect(dotShape.compareDocumentPosition(eyes) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Download SVG' }).compareDocumentPosition(eyes) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('starts on square frames and pupils and a pupil that follows the module color (AC-14)', () => {
    render(<App />);

    expect(frameGroup().getByRole('radio', { name: 'Square' })).toBeChecked();
    expect(pupilGroup().getByRole('radio', { name: 'Square' })).toBeChecked();
    expect(pupilColor().getByRole('radio', { name: /^Same as module color/ })).toBeChecked();
    const [, frames, pupils] = paths('Example QR code');
    expect(frames!.d).not.toContain('a');
    expect(pupils!.d).not.toContain('a');
  });

  it('redraws the current code with circle frames, leaving the dots — the matrix — as they were (AC-01)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    const [dotsBefore, , pupilsBefore] = paths('QR code for your text');

    await user.click(frameGroup().getByRole('radio', { name: 'Circle' }));

    const [dots, frames, pupils] = paths('QR code for your text');
    expect(frames!.d).toMatch(/a3\.5 3\.5/);
    expect(frames!.attrs).toContain('shape-rendering="geometricPrecision"');
    expect(dots).toEqual(dotsBefore);
    expect(pupils).toEqual(pupilsBefore);
  });

  it('redraws the dimmed example code with the chosen eyes before any text (AC-01)', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(frameGroup().getByRole('radio', { name: 'Circle' }));
    await user.click(pupilGroup().getByRole('radio', { name: 'Rounded' }));

    const [, frames, pupils] = paths('Example QR code');
    expect(frames!.d).toMatch(/a3\.5 3\.5/);
    expect(pupils!.d).toMatch(/a0\.75 0\.75/);
  });

  it('redraws the outdated code with the chosen eyes, adding no explanation (AC-11)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(field());
    await user.paste('a'.repeat(MAX_CONTENT_BYTES + 1));
    // The ✓ moves to the chosen card, and the summary of «Shapes» names it (c3-redesign AC-03);
    // apart from them, no text appears or goes.
    const text = () => {
      const page = document.body.cloneNode(true) as HTMLElement;
      for (const header of page.querySelectorAll('[aria-expanded]')) header.remove();
      return page.textContent!.replace(/✓/g, '');
    };
    const textBefore = text();

    await user.click(frameGroup().getByRole('radio', { name: 'Circle' }));

    expect(paths('Outdated QR code')[1]!.d).toMatch(/a3\.5 3\.5/);
    expect(screen.getAllByText(TOO_LONG_TEXT)).toHaveLength(1);
    expect(text()).toBe(textBefore);
    expect(screen.getByRole('button', { name: 'Download SVG' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  it('leaves "no code" as it is when the eyes change (AC-11)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(field());
    await user.paste('a'.repeat(MAX_CONTENT_BYTES + 1));
    const noCode = screen.getByRole('img', { name: 'No QR code' });
    const before = noCode.outerHTML;

    await user.click(pupilGroup().getByRole('radio', { name: 'Circle' }));

    expect(pupilGroup().getByRole('radio', { name: 'Circle' })).toBeChecked();
    expect(screen.getByRole('img', { name: 'No QR code' }).outerHTML).toBe(before);
    expect(screen.queryByRole('img', { name: 'Outdated QR code' })).toBeNull();
    expect(screen.getAllByText(TOO_LONG_TEXT)).toHaveLength(1);
  });

  it('paints the pupils in a custom pupil color and keeps the eye shapes through Reset colors', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(pupilGroup().getByRole('radio', { name: 'Circle' }));
    await user.click(pupilColor().getByRole('radio', { name: 'Rust #9a3b12' }));

    expect(paths('QR code for your text')[2]!.attrs).toContain('fill="#9a3b12"');

    await user.click(screen.getByRole('button', { name: 'Reset colors' }));

    expect(paths('QR code for your text')[2]!.attrs).toContain('fill="#000000"');
    expect(pupilGroup().getByRole('radio', { name: 'Circle' })).toBeChecked();
  });

  it('keeps the eyes but clears the content on a back/forward restore (AC-14)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');
    await user.click(frameGroup().getByRole('radio', { name: 'Rounded' }));
    await user.click(pupilColor().getByRole('radio', { name: 'Olive #4a5a1c' }));

    firePageshow(true);

    expect(field()).toHaveValue('');
    expect(frameGroup().getByRole('radio', { name: 'Rounded' })).toBeChecked();
    expect(pupilColor().getByRole('radio', { name: 'Olive #4a5a1c' })).toBeChecked();
  });

  it('starts on squares and "Same as module color" again on a fresh mount, touching no storage (AC-14)', async () => {
    const user = userEvent.setup();
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const { unmount } = render(<App />);
    await user.click(frameGroup().getByRole('radio', { name: 'Circle' }));
    await user.click(pupilColor().getByRole('radio', { name: 'Plum #4b2a4f' }));
    unmount();

    render(<App />);

    expect(frameGroup().getByRole('radio', { name: 'Square' })).toBeChecked();
    expect(pupilColor().getByRole('radio', { name: /^Same as module color/ })).toBeChecked();
    expect(setItem).not.toHaveBeenCalled();
  });
});

describe('App readability warning (readability-warning)', () => {
  const TITLE = 'Some scanners may not read this code';
  const MODULE_LOW =
    'Modules and background are close in brightness. Darken the modules, lighten the background or reset colors.';
  const INVERSION =
    "Light modules on a dark background aren't read by every scanner. Swap colors or make the modules darker.";
  const PUPIL_LIGHTER =
    'Pupils and background are close in brightness. Lighten the pupils or choose Same as module color.';
  const SAME = 'Module and background colors must be different.';
  const PUPIL_SAME = 'Pupil and background colors must be different.';
  const FORMAT = 'Enter 3 or 6 hex digits, with or without #, like #ff6633.';

  type Group = 'Module color' | 'Background color' | 'Pupil color';
  const group = (name: Group) => within(settingsGroup(name));
  const hexField = (name: Group) => group(name).getByRole('textbox', { name: 'Hex code' });
  const banner = () => screen.queryByRole('region', { name: TITLE });
  const reasons = () =>
    within(banner()!)
      .getAllByRole('listitem')
      .map((item) => item.textContent);
  const live = (container: HTMLElement) =>
    container.querySelector<HTMLElement>('.warning [aria-live="polite"]');

  /** Records every text written into the warning's live region until the returned stop is awaited. */
  function watchAnnouncements(container: HTMLElement) {
    const region = live(container)!;
    const writes: string[] = [];
    const observer = new MutationObserver(() => writes.push(region.textContent ?? ''));
    observer.observe(region, { childList: true, characterData: true, subtree: true });
    return async () => {
      await act(async () => {});
      observer.disconnect();
      return writes;
    };
  }

  async function typeHex(user: ReturnType<typeof userEvent.setup>, name: Group, text: string) {
    await user.clear(hexField(name));
    await user.type(hexField(name), `${text}{Enter}`);
  }

  it('shows no warning for black on white', () => {
    render(<App />);
    expect(banner()).toBeNull();
  });

  it('places the warning between the download actions and the settings in the DOM (c3-redesign ADR-0002)', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Swap colors' }));

    const order = [
      screen.getByRole('img', { name: 'Example QR code' }),
      screen.getByRole('button', { name: 'Download SVG' }),
      banner()!,
      container.querySelector('.settings')!,
    ];
    for (let i = 1; i < order.length; i++) {
      expect(
        order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
    expect(banner()!.closest('.warning')).not.toBeNull();
  });

  it('AC-01: #fbe1e1 on #fff6dc warns with one reason; Reset colors removes it', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(field(), 'https://example.com');

    await typeHex(user, 'Background color', '#fff6dc');
    expect(banner()).toBeNull();
    await typeHex(user, 'Module color', '#fbe1e1');

    expect(reasons()).toEqual([MODULE_LOW]);
    expect(previewSvg('QR code for your text')).toContain('#fbe1e1');

    await user.click(screen.getByRole('button', { name: 'Reset colors' }));
    expect(banner()).toBeNull();
  });

  it('AC-02: Swap colors warns about inversion only; swapping back removes it', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: 'Swap colors' }));
    expect(reasons()).toEqual([INVERSION]);

    await user.click(screen.getByRole('button', { name: 'Swap colors' }));
    expect(banner()).toBeNull();
  });

  it('AC-03 (б): Swap colors with own pupil #7a1f2b gives inversion and a lighter pupil', async () => {
    const user = userEvent.setup();
    render(<App />);
    await typeHex(user, 'Pupil color', '#7a1f2b');
    expect(banner()).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Swap colors' }));
    expect(reasons()).toEqual([INVERSION, PUPIL_LIGHTER]);
  });

  it('AC-05: #fefefe on white warns; #ffffff is refused next to the field, banner and announcement stay', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);

    await typeHex(user, 'Module color', '#fefefe');
    expect(reasons()).toEqual([MODULE_LOW]);
    await act(async () => {});
    const before = banner()!.outerHTML;
    const announced = live(container)!.textContent;
    const stop = watchAnnouncements(container);

    await typeHex(user, 'Module color', '#ffffff');
    expect(group('Module color').getByText(SAME)).toBeInTheDocument();
    expect(banner()!.outerHTML).toBe(before);

    // The same for a pupil color equal to the background.
    await typeHex(user, 'Pupil color', '#ffffff');
    expect(group('Pupil color').getByText(PUPIL_SAME)).toBeInTheDocument();
    expect(banner()!.outerHTML).toBe(before);

    expect(await stop()).toEqual([]);
    expect(live(container)!.textContent).toBe(announced);
  });

  it('AC-06: unfinished and invalid hex codes leave the warning alone', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.clear(hexField('Module color'));
    await user.type(hexField('Module color'), 'fbe1e1');
    expect(banner()).toBeNull();

    await user.clear(hexField('Module color'));
    await user.type(hexField('Module color'), '#fbe1');
    await user.tab();
    expect(group('Module color').getByText(FORMAT)).toBeInTheDocument();
    expect(banner()).toBeNull();
  });

  it('AC-06: an invalid or blank hex code keeps a shown warning and announces nothing new', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Swap colors' }));
    await act(async () => {});
    const before = banner()!.outerHTML;
    const announced = live(container)!.textContent;
    const stop = watchAnnouncements(container);

    await typeHex(user, 'Module color', '#fbe1');
    expect(group('Module color').getByText(FORMAT)).toBeInTheDocument();
    expect(banner()!.outerHTML).toBe(before);

    await user.clear(hexField('Background color'));
    await user.type(hexField('Background color'), '{Enter}');
    expect(banner()!.outerHTML).toBe(before);

    expect(await stop()).toEqual([]);
    expect(live(container)!.textContent).toBe(announced);
  });

  it('AC-07: the same warning in every preview state, with no new announcement', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Swap colors' }));
    const region = live(container)!;
    expect(region).toHaveTextContent(`${TITLE}. ${INVERSION}`);
    const shown = banner()!.outerHTML;
    const writes: string[] = [];
    const observer = new MutationObserver(() => writes.push(region.textContent ?? ''));
    observer.observe(region, { childList: true, characterData: true, subtree: true });

    // demo → current → stale (with the step-2 explanation) → current → demo
    await user.type(field(), 'hi');
    expect(banner()!.outerHTML).toBe(shown);
    await user.paste('a'.repeat(MAX_CONTENT_BYTES));
    expect(screen.getByText(TOO_LONG_TEXT)).toBeInTheDocument();
    expect(banner()!.outerHTML).toBe(shown);
    await user.clear(field());
    expect(banner()!.outerHTML).toBe(shown);

    // none: too long from empty
    field().focus();
    await user.paste('a'.repeat(MAX_CONTENT_BYTES + 1));
    expect(screen.getByRole('img', { name: 'No QR code' })).toBeInTheDocument();
    expect(banner()!.outerHTML).toBe(shown);

    await act(async () => {});
    observer.disconnect();
    expect(writes).toEqual([]);
  });

  it('keeps the warning, unannounced, on a back/forward restore (AC-12)', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Swap colors' }));
    const region = live(container)!;
    const writes: string[] = [];
    const observer = new MutationObserver(() => writes.push(region.textContent ?? ''));
    observer.observe(region, { childList: true, characterData: true, subtree: true });

    firePageshow(true);
    await act(async () => {});
    observer.disconnect();

    expect(reasons()).toEqual([INVERSION]);
    expect(writes).toEqual([]);
  });

  it('a shape change keeps the warning and announces nothing new', async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await user.click(screen.getByRole('button', { name: 'Swap colors' }));
    const region = live(container)!;
    const writes: string[] = [];
    const observer = new MutationObserver(() => writes.push(region.textContent ?? ''));
    observer.observe(region, { childList: true, characterData: true, subtree: true });

    await user.click(
      within(settingsGroup('Dot shape')).getByRole('radio', {
        name: 'Circle',
      }),
    );
    await act(async () => {});
    observer.disconnect();

    expect(reasons()).toEqual([INVERSION]);
    expect(writes).toEqual([]);
  });

  it('announces the end of a picker drag once, not the drag itself (AC-09)', async () => {
    const { container } = render(<App />);
    const region = live(container)!;
    const writes: string[] = [];
    const observer = new MutationObserver(() => writes.push(region.textContent ?? ''));
    observer.observe(region, { childList: true, characterData: true, subtree: true });
    const picker = group('Module color').getByLabelText('Pick module color');

    fireEvent.input(picker, { target: { value: '#fbe1e1' } });
    expect(reasons()).toEqual([MODULE_LOW]);
    fireEvent.input(picker, { target: { value: '#222222' } });
    expect(banner()).toBeNull();
    fireEvent.input(picker, { target: { value: '#fefefe' } });
    await act(async () => {});
    expect(writes).toEqual([]);

    fireEvent(picker, new Event('change', { bubbles: true }));
    await act(async () => {});
    observer.disconnect();
    expect(writes).toEqual([`${TITLE}. ${MODULE_LOW}`]);
  });
});

describe('App accordions (c3-redesign AC-03, AC-04, AC-13, AC-14)', () => {
  const header = (name: 'Colors' | 'Shapes') =>
    screen.getByRole('button', { name: new RegExp(`^${name}\\b`) });
  const open = () => [header('Colors'), header('Shapes')].map((b) => b.ariaExpanded);
  const dots = () =>
    [...header('Colors').querySelectorAll('[data-color]')].map((dot) =>
      dot.getAttribute('data-color'),
    );

  it('opens with «Colors» open, «Shapes» closed and the default summaries', () => {
    render(<App />);
    expect(open()).toEqual(['true', 'false']);
    expect(dots()).toEqual(['#000000', '#ffffff', '#000000']);
    expect(header('Colors')).toHaveAccessibleName('Colors Black, White, Same as module color');
    expect(header('Shapes')).toHaveAccessibleName('Shapes Square · Square · Square');
  });

  it('has the heading levels 1, 2, 3 and, inside «Shapes», 4 and 5', () => {
    render(<App />);
    openAccordion('Shapes');
    expect(
      screen.getAllByRole('heading').map((h) => `${h.tagName} ${h.textContent!.split(' ')[0]}`),
    ).toEqual([
      'H1 Make',
      'H2 Pick',
      'H3 Colors',
      'H3 Shapes',
      'H4 Dot',
      'H4 Corner',
      'H5 Frame',
      'H5 Pupil',
    ]);
  });

  it('changes a summary in the same update as the preview', () => {
    render(<App />);
    const seen: string[] = [];
    const observer = new MutationObserver(() => {
      seen.push(`${dots()[0]} ${previewSvg('Example QR code')!.includes('#7a1f2b')}`);
    });
    observer.observe(document.body, { subtree: true, childList: true, attributes: true });
    fireEvent.click(
      settingsGroup('Module color').querySelector<HTMLInputElement>('[value="#7a1f2b"]')!,
    );
    return Promise.resolve().then(() => {
      observer.disconnect();
      expect(seen).toEqual(['#7a1f2b true']);
      expect(header('Colors')).toHaveAccessibleName('Colors Burgundy, White, Same as module color');
      expect(dots()).toEqual(['#7a1f2b', '#ffffff', '#7a1f2b']);
    });
  });

  it('names the chosen shapes in the summary of «Shapes»', async () => {
    const user = userEvent.setup();
    render(<App />);
    const choose = (group: string, name: string) =>
      user.click(within(settingsGroup(group)).getByRole('radio', { name }));
    await choose('Dot shape', 'Circle');
    await choose('Frame shape', 'Rounded');
    expect(header('Shapes')).toHaveAccessibleName('Shapes Circle · Rounded · Square');
  });

  it('keeps a refused hex code and its explanation while «Colors» is closed (AC-04)', async () => {
    const user = userEvent.setup();
    render(<App />);
    const hexField = () =>
      within(screen.getByRole('group', { name: 'Module color' })).getByRole('textbox');
    await user.clear(hexField());
    await user.type(hexField(), '12345g{Enter}');
    const explanation = hexField().getAttribute('aria-describedby')!;
    const text = document.getElementById(explanation)!.textContent;
    expect(text).not.toBe('');

    await user.click(header('Colors'));
    expect(open()).toEqual(['false', 'false']);
    expect(dots()).toEqual(['#000000', '#ffffff', '#000000']);
    await user.click(header('Colors'));

    expect(hexField()).toHaveValue('12345g');
    expect(document.getElementById(explanation)).toHaveTextContent(text!);
  });

  it('keeps the open accordion on a restore from the back/forward cache', () => {
    render(<App />);
    openAccordion('Shapes');
    firePageshow(true);
    expect(open()).toEqual(['false', 'true']);
  });
});

describe('App scroll anchor of the warning (c3-redesign ADR-0002)', () => {
  const scrollTo = vi.fn();
  let actionsBottom = 0;
  /** How much lower something else on the page has pushed the settings. */
  let pushed = 0;

  beforeEach(() => {
    pushed = 0;
    scrollTo.mockClear();
    vi.stubGlobal('scrollTo', scrollTo);
    // jsdom has no layout: the settings lie 100px lower while the card shows a warning.
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      const warned = !!document.querySelector('.warning section');
      const top = this.closest('.settings') ? 300 + (warned ? 100 : 0) + pushed : 0;
      return { top, bottom: this.closest('.settings') ? top + 40 : actionsBottom } as DOMRect;
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const swap = () => fireEvent.click(screen.getByRole('button', { name: 'Swap colors' }));

  it('holds the control in use while the download actions are above the screen', () => {
    actionsBottom = -10;
    render(<App />);
    swap();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: 100, behavior: 'instant' });
    swap();
    expect(scrollTo).toHaveBeenLastCalledWith({ top: -100, behavior: 'instant' });
  });

  it('leaves the page where it is while the actions are on screen, even partly', () => {
    actionsBottom = 1;
    render(<App />);
    swap();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('holds the card while its actions are on screen, though the page gets shorter (review H1)', () => {
    actionsBottom = 1;
    render(<App />);
    swap();
    // The warning goes and the browser cannot keep the scroll: the card comes down by 60px.
    const card = screen.getByRole('region', { name: 'Preview' });
    card.getBoundingClientRect = () =>
      ({ top: document.querySelector('.warning section') ? 0 : 60, bottom: 500 }) as DOMRect;
    swap();
    expect(scrollTo.mock.calls).toEqual([[{ top: 60, behavior: 'instant' }]]);
  });

  it.each([
    ['the next change of the content', () => fireEvent.change(field(), { target: { value: 'a' } })],
    ['a restore from the back/forward cache', () => firePageshow(true)],
  ])('does not carry an unused hold over to %s', (_, next) => {
    actionsBottom = -10;
    render(<App />);
    swap();
    // The system picker closed on the color it already had: a finished choice that changes nothing.
    const picker = screen.getByLabelText<HTMLInputElement>('Pick module color');
    fireEvent(picker, new Event('change', { bubbles: true }));
    scrollTo.mockClear();
    pushed = 50;
    next();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

describe('the room under the page when the window changes its size (review I6)', () => {
  const room = () => document.documentElement.style.getPropertyValue('--scroll-anchor-room');

  beforeEach(() => document.documentElement.style.setProperty('--scroll-anchor-room', '500px'));
  afterEach(() => document.documentElement.style.removeProperty('--scroll-anchor-room'));

  it('goes, as far as the page does not need it', () => {
    render(<App />);
    fireEvent(window, new Event('resize'));
    expect(room()).toBe('0px');
  });

  it('stays while the on-screen keyboard may have taken the height', () => {
    render(<App />);
    screen.getByRole('textbox', { name: 'Text or link' }).focus();
    fireEvent(window, new Event('resize'));
    expect(room()).toBe('500px');
  });
});
