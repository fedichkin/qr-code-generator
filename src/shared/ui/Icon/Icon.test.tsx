import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Icon, type IconName } from './index';

const NAMES: IconName[] = ['alert-circle', 'check', 'chevron-down', 'download', 'lock', 'plus'];

describe('Icon', () => {
  it.each(NAMES)('draws the Tabler outline icon %s, hidden from screen readers', (name) => {
    const { container } = render(<Icon name={name} />);
    const svg = container.querySelector('svg');
    expect(svg).toHaveClass(`tabler-icon-${name}`);
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('stroke-width', '2');
    expect(svg).toHaveAttribute('stroke', 'currentColor');
  });

  it('is 18 px, or 16 px where asked', () => {
    const { container } = render(
      <>
        <Icon name="download" />
        <Icon name="chevron-down" size={16} />
      </>,
    );
    const sizes = [...container.querySelectorAll('svg')].map((svg) => [
      svg.getAttribute('width'),
      svg.getAttribute('height'),
    ]);
    expect(sizes).toEqual([
      ['18', '18'],
      ['16', '16'],
    ]);
  });

  it('passes a class on', () => {
    const { container } = render(<Icon name="check" className="turn" />);
    expect(container.querySelector('svg')).toHaveClass('turn');
  });
});
