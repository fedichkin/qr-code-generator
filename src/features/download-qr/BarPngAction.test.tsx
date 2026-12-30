import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { BarPngAction, DownloadActions, type DownloadController } from './index';
import type { PreviewState } from '@/core/preview';
import { DEFAULT_STYLE } from '@/core/style';

const controller = (over: Partial<DownloadController> = {}): DownloadController => ({
  available: true,
  reason: null,
  message: null,
  preparing: false,
  downloadSvg: vi.fn(),
  downloadPng: vi.fn(() => Promise.resolve()),
  liveRegionRef: createRef(),
  ...over,
});

describe('BarPngAction (c3-redesign AC-07)', () => {
  it('is the PNG action with its visible text only, outside the Tab order', async () => {
    const shared = controller();
    render(<BarPngAction controller={shared} />);
    const button = screen.getByRole('button', { name: 'PNG' });
    expect(button).not.toHaveAttribute('aria-label');
    expect(button).toHaveAttribute('tabindex', '-1');
    expect(button).not.toHaveAttribute('aria-disabled');
    await userEvent.click(button);
    expect(shared.downloadPng).toHaveBeenCalledTimes(1);
  });

  it.each([
    [{ tone: 'reason', text: 'Type some text first to download your code.' }, false],
    [{ tone: 'confirmation', text: 'PNG download started.' }, true],
    [{ tone: 'error', text: "Couldn't create the PNG. Try again or download the SVG." }, true],
  ] as const)('shows the same line as the card: %j', (message, available) => {
    const shared = controller({ message, available });
    const bar = render(<BarPngAction controller={shared} />);
    const status = bar.container.querySelector('p')!;
    expect(status).toHaveTextContent(message.text);
    expect(status.classList.contains('error')).toBe(message.tone === 'error');
    expect(screen.getByRole('button').getAttribute('aria-disabled')).toBe(
      available ? null : 'true',
    );
    bar.unmount();

    const preview = { kind: 'demo' } as PreviewState;
    const card = render(
      <DownloadActions preview={preview} style={DEFAULT_STYLE} controller={shared} />,
    );
    expect(card.container.querySelector('p[id]')).toHaveTextContent(message.text);
  });

  it('announces nothing', () => {
    const message = { tone: 'confirmation', text: 'PNG download started.' } as const;
    const { container } = render(<BarPngAction controller={controller({ message })} />);
    expect(container.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull();
  });
});

describe('DownloadActions in the C3 look (AC-12)', () => {
  it('shows "PNG" and "SVG" with icons under "Download", named "Download PNG" and "Download SVG"', () => {
    const { container } = render(
      <DownloadActions
        preview={{ kind: 'demo' } as PreviewState}
        style={DEFAULT_STYLE}
        controller={controller()}
      />,
    );
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(['PNG', 'SVG']);
    expect(buttons.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Download PNG',
      'Download SVG',
    ]);
    expect(container.querySelectorAll('.tabler-icon-download')).toHaveLength(2);
    expect(screen.getByText('Download')).toBeVisible();
  });
});
