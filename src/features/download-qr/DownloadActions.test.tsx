import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PreviewState } from '@/core/preview';
import { encodeContent, type QrCode } from '@/core/qr';
import { renderSvg } from '@/core/render';
import { DEFAULT_STYLE, type StyleSettings } from '@/core/style';
import { rasterizePng, saveBlob, type PngError } from './browserDownload';
import type { Result } from '@/core/result';
import { DownloadActions } from './index';

vi.mock('./browserDownload', () => ({ saveBlob: vi.fn(), rasterizePng: vi.fn() }));

const TYPE_FIRST = 'Type some text first to download your code.';
const SHORTEN = 'Shorten the text to download your code.';
const SVG_SENT = 'SVG download started.';
const PNG_SENT = 'PNG download started.';
const PNG_FAILED = "Couldn't create the PNG. Try again or download the SVG.";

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
  vi.mocked(rasterizePng).mockReset();
});

/** Makes `rasterizePng` wait until the test settles it. */
function pendingPng() {
  let settle: (result: Result<Blob, PngError>) => void = () => {};
  vi.mocked(rasterizePng).mockImplementation(
    () =>
      new Promise((resolve) => {
        settle = resolve;
      }),
  );
  return {
    settle: async (result: Result<Blob, PngError>) => {
      await act(async () => settle(result));
    },
  };
}

/** Records unhandled promise rejections (Vitest runs on Node; the test tsconfig has no Node types). */
function watchUnhandledRejections() {
  type Listener = (reason: unknown) => void;
  const { process } = globalThis as unknown as {
    process: { on(e: string, f: Listener): void; off(e: string, f: Listener): void };
  };
  const reasons: unknown[] = [];
  const listener: Listener = (reason) => reasons.push(reason);
  process.on('unhandledRejection', listener);
  return {
    stop: () => {
      process.off('unhandledRejection', listener);
      return reasons;
    },
  };
}

const PNG = new Blob(['png'], { type: 'image/png' });
const ok = (value: Blob): Result<Blob, PngError> => ({ ok: true, value });
const failed = (code: PngError['code']): Result<Blob, PngError> => ({
  ok: false,
  error: { code, message: 'x' },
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

  it('lets a result within 50 ms replace the one not yet announced (screens.md)', async () => {
    vi.useFakeTimers();
    try {
      const { container } = renderActions(current());
      const region = liveRegion(container);
      const texts = recordAnnouncements(region);

      // Each async act flushes the MutationObserver, so every write is recorded on its own.
      const step = (run: () => void) => act(async () => run());

      await step(() => svgButton().click());
      await step(() => vi.advanceTimersByTime(49));
      expect(region).toBeEmptyDOMElement();
      await step(() => svgButton().click());
      // The first result's slot (50 ms after its click) passes without a word.
      await step(() => vi.advanceTimersByTime(1));
      expect(region).toBeEmptyDOMElement();
      await step(() => vi.advanceTimersByTime(49));

      expect(saveBlob).toHaveBeenCalledTimes(2);
      expect(region).toHaveTextContent(SVG_SENT);
      expect(texts).toEqual([SVG_SENT]);
    } finally {
      vi.useRealTimers();
    }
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

describe('DownloadActions preparing a PNG', () => {
  it('locks both actions while preparing: one rasterization, no file, nothing announced', async () => {
    const user = userEvent.setup();
    pendingPng();
    const { container } = renderActions(current());
    const texts = recordAnnouncements(liveRegion(container));

    await user.click(pngButton());

    expect(pngButton()).toHaveFocus();
    expect(pngButton()).toHaveAttribute('aria-disabled', 'true');
    expect(svgButton()).toHaveAttribute('aria-disabled', 'true');
    await user.click(pngButton());
    await user.keyboard('{Enter}');
    await user.click(svgButton());

    expect(rasterizePng).toHaveBeenCalledTimes(1);
    expect(saveBlob).not.toHaveBeenCalled();
    expect(texts).toEqual([]);
  });

  it('rasterizes the export-size SVG and saves qr-code.png, announced once', async () => {
    const user = userEvent.setup();
    const png = pendingPng();
    const { container } = renderActions(current());
    const texts = recordAnnouncements(liveRegion(container));

    await user.click(pngButton());
    const [svg, side] = vi.mocked(rasterizePng).mock.calls[0]!;
    const n = CODE.size + 8;
    expect(side).toBe(Math.ceil(1024 / n) * n);
    expect(svg).toContain(`width="${side}" height="${side}" viewBox="0 0 ${n} ${n}"`);
    await png.settle(ok(PNG));

    expect(saveBlob).toHaveBeenCalledExactlyOnceWith(PNG, 'qr-code.png');
    expect(screen.getByText(PNG_SENT, { selector: 'p' })).toBeVisible();
    await waitFor(() => expect(texts).toEqual([PNG_SENT]));
    expect(pngButton()).not.toHaveAttribute('aria-disabled');
    expect(svgButton()).not.toHaveAttribute('aria-disabled');
    expect(pngButton()).toHaveFocus();
  });

  it.each<PngError['code']>(['png-failed', 'png-timeout'])(
    'on %s explains the failure once, saves nothing and offers both actions again',
    async (code) => {
      const user = userEvent.setup();
      const png = pendingPng();
      const { container } = renderActions(current());
      const texts = recordAnnouncements(liveRegion(container));

      await user.click(pngButton());
      await png.settle(failed(code));

      expect(saveBlob).not.toHaveBeenCalled();
      expect(screen.getByText(PNG_FAILED, { selector: 'p' })).toBeVisible();
      await waitFor(() => expect(texts).toEqual([PNG_FAILED]));
      expect(pngButton()).not.toHaveAttribute('aria-disabled');
      expect(pngButton()).toHaveFocus();
    },
  );

  it.each([
    [
      'rasterizePng throws',
      () =>
        vi.mocked(rasterizePng).mockImplementation(() => {
          throw new Error('boom');
        }),
    ],
    ['rasterizePng rejects', () => vi.mocked(rasterizePng).mockRejectedValue(new Error('boom'))],
    [
      'saveBlob throws',
      () => {
        vi.mocked(rasterizePng).mockResolvedValue(ok(PNG));
        vi.mocked(saveBlob).mockImplementationOnce(() => {
          throw new Error('boom');
        });
      },
    ],
  ])('when %s: reports png-failed once and offers both actions again', async (_, arrange) => {
    const user = userEvent.setup();
    const unhandled = watchUnhandledRejections();
    arrange();
    const { container } = renderActions(current());
    const texts = recordAnnouncements(liveRegion(container));

    await user.click(pngButton());

    expect(await screen.findByText(PNG_FAILED, { selector: 'p' })).toBeVisible();
    await waitFor(() => expect(texts).toEqual([PNG_FAILED]));
    expect(pngButton()).not.toHaveAttribute('aria-disabled');
    expect(svgButton()).not.toHaveAttribute('aria-disabled');
    expect(unhandled.stop()).toEqual([]);
  });

  it('after unmounting mid-preparation swallows a late failure without a warning', async () => {
    const user = userEvent.setup();
    const errors = vi.spyOn(console, 'error');
    const unhandled = watchUnhandledRejections();
    let rejectLate: (e: Error) => void = () => {};
    vi.mocked(rasterizePng).mockImplementation(
      () =>
        new Promise((_, reject) => {
          rejectLate = reject;
        }),
    );
    const { unmount } = renderActions(current());

    await user.click(pngButton());
    unmount();
    await act(async () => rejectLate(new Error('late')));
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(unhandled.stop()).toEqual([]);
    expect(errors).not.toHaveBeenCalled();
    expect(saveBlob).not.toHaveBeenCalled();
  });

  it('clears the previous result from the line when a PNG starts', async () => {
    const user = userEvent.setup();
    pendingPng();
    renderActions(current());

    await user.click(svgButton());
    expect(screen.getByText(SVG_SENT, { selector: 'p' })).toBeInTheDocument();
    await user.click(pngButton());

    expect(screen.queryByText(SVG_SENT, { selector: 'p' })).toBeNull();
  });

  it('when the content becomes too long meanwhile: saves the snapshot, shows the reason, announces once', async () => {
    const user = userEvent.setup();
    const png = pendingPng();
    const { container, rerenderWith } = renderActions(current());
    const texts = recordAnnouncements(liveRegion(container));

    await user.click(pngButton());
    rerenderWith({ kind: 'stale', code: CODE });
    expect(screen.getByText(SHORTEN)).toBeVisible();
    await png.settle(ok(PNG));

    expect(saveBlob).toHaveBeenCalledExactlyOnceWith(PNG, 'qr-code.png');
    expect(screen.getByText(SHORTEN)).toBeVisible();
    await waitFor(() => expect(texts).toEqual([PNG_SENT]));
    expect(pngButton()).toHaveAttribute('aria-disabled', 'true');
  });

  it('keeps the snapshot and shows the result when the code changes but stays current', async () => {
    const user = userEvent.setup();
    const png = pendingPng();
    const { rerenderWith } = renderActions(current());

    await user.click(pngButton());
    const snapshotSvg = vi.mocked(rasterizePng).mock.calls[0]![0];
    rerenderWith(current(encoded('https://example.org/changed')));
    await png.settle(ok(PNG));

    expect(rasterizePng).toHaveBeenCalledTimes(1);
    expect(snapshotSvg).toBe(
      renderSvg(CODE, DEFAULT_STYLE, { size: vi.mocked(rasterizePng).mock.calls[0]![1] }),
    );
    expect(screen.getByText(PNG_SENT, { selector: 'p' })).toBeVisible();
  });

  it('does nothing in demo', async () => {
    const user = userEvent.setup();
    renderActions({ kind: 'demo' });

    await user.click(pngButton());

    expect(rasterizePng).not.toHaveBeenCalled();
  });

  it('after unmounting mid-preparation saves nothing and logs no React warning', async () => {
    const user = userEvent.setup();
    const errors = vi.spyOn(console, 'error');
    const png = pendingPng();
    const { unmount } = renderActions(current());

    await user.click(pngButton());
    unmount();
    await png.settle(ok(PNG));

    expect(saveBlob).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
  });
});
