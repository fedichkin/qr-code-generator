import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_CONTENT_BYTES } from '@/core/qr';
import { App } from './App';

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
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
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
