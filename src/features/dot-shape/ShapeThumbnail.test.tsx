import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { DOT_SHAPES, type DotShape } from '@/core/style';
import { SHAPE_LABELS } from './labels';
import { ShapeThumbnail } from './ShapeThumbnail';

function thumbnail(shape: DotShape) {
  const { container } = render(<ShapeThumbnail shape={shape} />);
  return container.querySelector('svg')!;
}

describe('ShapeThumbnail', () => {
  it.each(DOT_SHAPES)('is a decorative unit-square SVG for %s', (shape) => {
    const svg = thumbnail(shape);

    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('viewBox', '0 0 1 1');
    expect(svg.children).toHaveLength(1);
  });

  it('draws the square over the whole cell', () => {
    const figure = thumbnail('square').firstElementChild!;

    expect(figure.tagName).toBe('rect');
    expect(figure).toHaveAttribute('width', '1');
    expect(figure).toHaveAttribute('height', '1');
    expect(figure).not.toHaveAttribute('rx');
  });

  it('draws the rounded square over the whole cell with a corner radius of 0.25', () => {
    const figure = thumbnail('rounded').firstElementChild!;

    expect(figure.tagName).toBe('rect');
    expect(figure).toHaveAttribute('width', '1');
    expect(figure).toHaveAttribute('height', '1');
    expect(figure).toHaveAttribute('rx', '0.25');
  });

  it('draws the circle with a diameter of 1, centred in the cell', () => {
    const figure = thumbnail('circle').firstElementChild!;

    expect(figure.tagName).toBe('circle');
    expect(figure).toHaveAttribute('cx', '0.5');
    expect(figure).toHaveAttribute('cy', '0.5');
    expect(figure).toHaveAttribute('r', '0.5');
  });

  it.each(DOT_SHAPES)(
    'carries no style attribute and no colour of its own for %s — the token colours it',
    (shape) => {
      const svg = thumbnail(shape);

      for (const element of [svg, ...svg.querySelectorAll('*')]) {
        expect(element).not.toHaveAttribute('style');
        expect(element).not.toHaveAttribute('fill');
        expect(element).not.toHaveAttribute('stroke');
      }
      expect(svg.getAttribute('class')).toBeTruthy();
    },
  );
});

describe('SHAPE_LABELS', () => {
  it('names every shape of the set as the screen manifest says', () => {
    expect(DOT_SHAPES.map((shape) => SHAPE_LABELS[shape])).toEqual(['Square', 'Rounded', 'Circle']);
  });
});
