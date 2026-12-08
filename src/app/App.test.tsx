import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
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

    expect(
      screen.getByRole('heading', { level: 1, name: 'QR Code Generator' }),
    ).toBeInTheDocument();
  });

  it('keeps the phone order in the DOM: field → preview → settings → download (qr-colors ADR-0003)', () => {
    const { container } = render(<App />);
    const settings = container.querySelector('.settings');
    expect(settings).not.toBeNull();

    const order = [
      field(),
      screen.getByRole('img', { name: 'Example QR code' }),
      settings!,
      screen.getByRole('button', { name: 'Download SVG' }),
    ];
    for (let i = 1; i < order.length; i++) {
      expect(
        order[i - 1]!.compareDocumentPosition(order[i]!) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
    // The preview and the download actions sit in separate areas, so only the square is pinned on a phone.
    expect(order[1]!.closest('.preview')?.contains(order[3]!)).toBe(false);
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
    // No button redraws the code: the only buttons on the page are the download actions (step 3).
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Download SVG',
      'Download PNG',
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
