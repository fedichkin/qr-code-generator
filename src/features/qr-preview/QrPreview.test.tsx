import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { QrPreview, type QrPreviewProps } from './index';

const SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9" aria-hidden="true">' +
  '<rect width="9" height="9" fill="#ffffff"/><path fill="#000000" d="M4 4h1v1h-1z"/></svg>';

const STATES: [QrPreviewProps['state'], string, string | null][] = [
  ['current', 'QR code for your text', null],
  ['demo', 'Example QR code', 'Example'],
  ['stale', 'Outdated QR code', 'Outdated'],
];

describe('QrPreview', () => {
  it.each(STATES)('names the %s state %j and shows the code', (state, name) => {
    render(<QrPreview state={state} svg={SVG} />);

    const preview = screen.getByRole('img', { name });
    const svg = preview.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg!.querySelector('path')).toHaveAttribute('d', 'M4 4h1v1h-1z');
  });

  it.each(STATES)('in the %s state labels the code with a hidden band %j', (state, _name, band) => {
    render(<QrPreview state={state} svg={SVG} />);
    const preview = screen.getByRole('img');

    if (band === null) {
      expect(preview).not.toHaveTextContent(/Example|Outdated/);
      return;
    }
    const bandElement = [...preview.querySelectorAll('[aria-hidden="true"]')].find(
      (element) => element.textContent === band,
    );
    expect(bandElement).toBeDefined();
  });

  it('names the none state "No QR code", shows "No code" and no svg — even if one is passed', () => {
    render(<QrPreview state="none" svg={SVG} />);

    const preview = screen.getByRole('img', { name: 'No QR code' });
    expect(preview.querySelector('svg')).toBeNull();
    expect(preview).toHaveTextContent('No code');
  });

  it('shows no svg when there is none to show', () => {
    render(<QrPreview state="current" svg={null} />);

    expect(screen.getByRole('img').querySelector('svg')).toBeNull();
  });

  it.each(['current', 'demo', 'stale', 'none'] as const)(
    'offers no way to take the code in the %s state (AC-08)',
    (state) => {
      const { container } = render(<QrPreview state={state} svg={SVG} />);

      expect(screen.queryByRole('button')).not.toBeInTheDocument();
      expect(screen.queryByRole('link')).not.toBeInTheDocument();
      expect(container.querySelector('a, button, [download]')).toBeNull();
    },
  );

  it('keeps the same wrapper element across state changes, so the square never remounts', () => {
    const { rerender } = render(<QrPreview state="demo" svg={SVG} />);
    const wrapper = screen.getByRole('img');

    rerender(<QrPreview state="current" svg={SVG} />);
    rerender(<QrPreview state="stale" svg={SVG} />);
    rerender(<QrPreview state="none" svg={null} />);

    expect(screen.getByRole('img', { name: 'No QR code' })).toBe(wrapper);
  });
});

describe('QrPreview thumbnail for the preview bar (c3-redesign AC-05, AC-11, AC-13)', () => {
  it.each(STATES)(
    'in the %s state shows the same code without a role or a name',
    (state, _n, band) => {
      const { container } = render(<QrPreview variant="thumbnail" state={state} svg={SVG} />);

      expect(screen.queryByRole('img')).toBeNull();
      expect(container.querySelector('[role], [aria-label]')).toBeNull();
      expect(container.querySelector('svg path')).toHaveAttribute('d', 'M4 4h1v1h-1z');
      expect(container.textContent).toBe(band ?? '');
      expect(container.firstElementChild).toHaveClass('thumbnail', state);
    },
  );

  it('shows "No code" and no svg in the none state', () => {
    const { container } = render(<QrPreview variant="thumbnail" state="none" svg={SVG} />);

    expect(screen.queryByRole('img')).toBeNull();
    expect(container.querySelector('svg')).toBeNull();
    expect(container).toHaveTextContent('No code');
  });

  it('is the card unless told otherwise', () => {
    render(<QrPreview state="current" svg={SVG} />);

    expect(screen.getByRole('img')).toHaveClass('card');
  });
});
