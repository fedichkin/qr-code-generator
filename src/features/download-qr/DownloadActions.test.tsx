import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PreviewState } from '@/core/preview';
import { encodeContent, type QrCode } from '@/core/qr';
import { DEFAULT_STYLE, type StyleSettings } from '@/core/style';
import { saveBlob } from './browserDownload';
import { DownloadActions } from './index';

vi.mock('./browserDownload', () => ({ saveBlob: vi.fn(), rasterizePng: vi.fn() }));

const TYPE_FIRST = 'Type some text first to download your code.';
const SHORTEN = 'Shorten the text to download your code.';
const SVG_SENT = 'SVG download started.';

function encoded(content: string): QrCode {
  const result = encodeContent(content);
  if (!result.ok) throw new Error('fixture content must fit');
  return result.value;
}

const CODE = encoded('https://example.com');
const current = (code: QrCode = CODE): PreviewState => ({ kind: 'current', code });

function svgButton() {
  return screen.getByRole('button', { name: 'Download SVG' });
}

function pngButton() {
  return screen.getByRole('button', { name: 'Download PNG' });
}

function liveRegion(container: HTMLElement) {
  const region = container.querySelector('[aria-live="polite"]');
  if (!(region instanceof HTMLElement)) throw new Error('no live region');
  return region;
}

/** Every non-empty text written into the live region, in order. */
function recordAnnouncements(region: HTMLElement) {
  const texts: string[] = [];
  const observer = new MutationObserver(() => {
    if (region.textContent) texts.push(region.textContent);
  });
  observer.observe(region, { childList: true, characterData: true, subtree: true });
  return texts;
}

function renderActions(preview: PreviewState, style: StyleSettings = DEFAULT_STYLE) {
  const view = render(<DownloadActions preview={preview} style={style} />);
  return {
    ...view,
    rerenderWith: (p: PreviewState, s: StyleSettings = style) =>
      view.rerender(<DownloadActions preview={p} style={s} />),
  };
}

beforeEach(() => {
  vi.mocked(saveBlob).mockClear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('DownloadActions when the code is not current', () => {
  it.each<[PreviewState, string]>([
    [{ kind: 'demo' }, TYPE_FIRST],
    [{ kind: 'stale', code: CODE }, SHORTEN],
    [{ kind: 'none' }, SHORTEN],
  ])('in %o keeps both buttons focusable but unavailable, described by %j', (preview, reason) => {
    renderActions(preview);

    for (const button of [svgButton(), pngButton()]) {
      expect(button).toHaveAttribute('aria-disabled', 'true');
      expect(button).not.toHaveAttribute('disabled');
      expect(button).toHaveAttribute('type', 'button');
      expect(button).toHaveAccessibleDescription(reason);
    }
    expect(screen.getByText(reason)).toBeVisible();
  });

  it.each<PreviewState>([{ kind: 'demo' }, { kind: 'stale', code: CODE }, { kind: 'none' }])(
    'in %o ignores click, Enter and Space: no file, nothing announced',
    async (preview) => {
      const user = userEvent.setup();
      const { container } = renderActions(preview);
      const texts = recordAnnouncements(liveRegion(container));

      for (const button of [svgButton(), pngButton()]) {
        await user.click(button);
        expect(button).toHaveFocus();
        await user.keyboard('{Enter}');
        await user.keyboard(' ');
      }

      expect(saveBlob).not.toHaveBeenCalled();
      expect(liveRegion(container)).toBeEmptyDOMElement();
      expect(texts).toEqual([]);
    },
  );
});

describe('DownloadActions when the code is current', () => {
  it('offers both buttons with an empty status line', () => {
    renderActions(current());

    expect(svgButton()).not.toHaveAttribute('aria-disabled');
    expect(pngButton()).not.toHaveAttribute('aria-disabled');
    expect(svgButton()).toHaveAccessibleDescription('');
  });

  it('saves qr-code.svg sized for export, confirms it once and keeps the focus', async () => {
    const user = userEvent.setup();
    const { container } = renderActions(current());
    const texts = recordAnnouncements(liveRegion(container));

    await user.click(svgButton());

    expect(saveBlob).toHaveBeenCalledTimes(1);
    const [blob, fileName] = vi.mocked(saveBlob).mock.calls[0]!;
    expect(fileName).toBe('qr-code.svg');
    expect(blob.type).toBe('image/svg+xml');
    const svg = await blob.text();
    const n = CODE.size + 8;
    const side = Math.ceil(1024 / n) * n;
    expect(svg).toContain(`width="${side}" height="${side}" viewBox="0 0 ${n} ${n}"`);
    expect(svg).not.toContain('example.com');

    expect(screen.getByText(SVG_SENT, { selector: 'p' })).toBeVisible();
    await waitFor(() => expect(liveRegion(container)).toHaveTextContent(SVG_SENT));
    expect(texts).toEqual([SVG_SENT]);
    expect(svgButton()).toHaveFocus();
  });

  it('saves a new file and announces again on every click', async () => {
    const user = userEvent.setup();
    const { container } = renderActions(current());
    const texts = recordAnnouncements(liveRegion(container));

    await user.click(svgButton());
    await waitFor(() => expect(texts).toEqual([SVG_SENT]));
    await user.keyboard('{Enter}');
    await waitFor(() => expect(texts).toEqual([SVG_SENT, SVG_SENT]));

    expect(saveBlob).toHaveBeenCalledTimes(2);
  });

  it('clears the confirmation when the code changes but stays current', async () => {
    const user = userEvent.setup();
    const { rerenderWith } = renderActions(current());
    await user.click(svgButton());
    expect(screen.getByText(SVG_SENT, { selector: 'p' })).toBeInTheDocument();

    rerenderWith(current(encoded('https://example.org')));

    expect(screen.queryByText(SVG_SENT, { selector: 'p' })).toBeNull();
  });

  it('clears the confirmation when the style changes', async () => {
    const user = userEvent.setup();
    const preview = current();
    const { rerenderWith } = renderActions(preview);
    await user.click(svgButton());

    rerenderWith(preview, { ...DEFAULT_STYLE });

    expect(screen.queryByText(SVG_SENT, { selector: 'p' })).toBeNull();
  });

  it('shows the shorten reason when the content becomes too long after a download', async () => {
    const user = userEvent.setup();
    const { rerenderWith } = renderActions(current());
    await user.click(svgButton());

    rerenderWith({ kind: 'stale', code: CODE });

    expect(screen.getByText(SHORTEN)).toBeVisible();
    expect(screen.queryByText(SVG_SENT, { selector: 'p' })).toBeNull();
  });
});
