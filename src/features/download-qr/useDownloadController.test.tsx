import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PreviewState } from '@/core/preview';
import { encodeContent } from '@/core/qr';
import type { Result } from '@/core/result';
import { DEFAULT_STYLE } from '@/core/style';
import { rasterizePng, saveBlob, type PngError } from './browserDownload';
import { DownloadActions, useDownloadController } from './index';

vi.mock('./browserDownload', () => ({ saveBlob: vi.fn(), rasterizePng: vi.fn() }));

/* c3-redesign ADR-0006: one download state behind the card's actions and the preview bar's PNG. */

function currentPreview(): PreviewState {
  const result = encodeContent('https://example.com');
  if (!result.ok) throw new Error('fixture content must fit');
  return { kind: 'current', code: result.value };
}

const CURRENT = currentPreview();

/** The card's actions and a second consumer of the same controller, as the preview bar will be. */
function Page({ preview }: { preview: PreviewState }) {
  const controller = useDownloadController(preview, DEFAULT_STYLE);
  return (
    <>
      <DownloadActions preview={preview} style={DEFAULT_STYLE} controller={controller} />
      <button
        type="button"
        aria-disabled={!controller.available || undefined}
        onClick={() => void controller.downloadPng()}
      >
        Second PNG
      </button>
      <output aria-live="off">{controller.message?.text}</output>
    </>
  );
}

const second = () => screen.getByRole('button', { name: 'Second PNG' });
const card = () => screen.getByRole('button', { name: 'Download PNG' });

let settle: (result: Result<Blob, PngError>) => void;

beforeEach(() => {
  vi.mocked(saveBlob).mockClear();
  vi.mocked(rasterizePng)
    .mockReset()
    .mockImplementation(
      () =>
        new Promise((resolve) => {
          settle = resolve;
        }),
    );
});

describe('useDownloadController shared by two consumers (AC-07)', () => {
  it('makes one PNG, however many actions are pressed while it is prepared', async () => {
    const user = userEvent.setup();
    render(<Page preview={CURRENT} />);

    await user.click(second());
    expect(second()).toHaveAttribute('aria-disabled', 'true');
    expect(card()).toHaveAttribute('aria-disabled', 'true');
    await user.click(card());
    await user.click(second());
    expect(rasterizePng).toHaveBeenCalledTimes(1);

    const png = new Blob(['png']);
    await act(async () => settle({ ok: true, value: png }));
    expect(saveBlob).toHaveBeenCalledExactlyOnceWith(png, expect.stringMatching(/\.png$/));
    expect(second()).not.toHaveAttribute('aria-disabled');
    expect(card()).not.toHaveAttribute('aria-disabled');
  });

  it('shows the same result to both and announces it once, from the card', async () => {
    const user = userEvent.setup();
    const { container } = render(<Page preview={CURRENT} />);
    const regions = container.querySelectorAll('[aria-live="polite"]');
    expect(regions).toHaveLength(1);
    const announced: string[] = [];
    new MutationObserver(() => {
      if (regions[0]!.textContent) announced.push(regions[0]!.textContent);
    }).observe(regions[0]!, { childList: true, characterData: true, subtree: true });

    await user.click(second());
    await act(async () => settle({ ok: true, value: new Blob(['png']) }));
    await act(() => new Promise((resolve) => setTimeout(resolve, 120)));

    expect(screen.getByRole('status', { hidden: true })).toHaveTextContent('PNG download started.');
    expect(container.querySelector('p[id]')).toHaveTextContent('PNG download started.');
    expect(announced).toEqual(['PNG download started.']);
  });

  it('gives both the same reason when there is nothing to download', async () => {
    const user = userEvent.setup();
    const { container } = render(<Page preview={{ ...CURRENT, kind: 'demo' } as PreviewState} />);
    await user.click(second());
    expect(rasterizePng).not.toHaveBeenCalled();
    const reason = 'Type some text first to download your code.';
    expect(screen.getByRole('status', { hidden: true })).toHaveTextContent(reason);
    expect(container.querySelector('p[id]')).toHaveTextContent(reason);
  });
});
