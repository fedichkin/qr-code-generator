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
  /** The five cells of the C3 thumbnail; a dot is 0.9 of its cell, centred in it. */
  const CELLS = [
    [0, 0],
    [2, 0],
    [1, 1],
    [0, 2],
    [2, 2],
  ] as const;

  it.each(DOT_SHAPES)('is a decorative SVG of five dots in a 3×3 field for %s', (shape) => {
    const svg = thumbnail(shape);

    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('viewBox', '0 0 3 3');
    expect(svg.children).toHaveLength(5);
  });

  const numbers = (figure: Element, names: readonly string[]) =>
    names.map((name) => Number(figure.getAttribute(name)));

  it.each([
    ['square', 0],
    ['rounded', 0.25 * 0.9],
  ] as const)('draws %s dots 0.9 wide with a corner radius of %d', (shape, radius) => {
    [...thumbnail(shape).children].forEach((figure, i) => {
      const [x, y] = CELLS[i]!;
      expect(figure.tagName).toBe('rect');
      const drawn = numbers(figure, ['x', 'y', 'width', 'height', 'rx']);
      [x + 0.05, y + 0.05, 0.9, 0.9, radius].forEach((want, k) =>
        expect(drawn[k]).toBeCloseTo(want, 5),
      );
    });
  });

  it('draws circles with a diameter of 0.9, centred in their cells', () => {
    [...thumbnail('circle').children].forEach((figure, i) => {
      const [x, y] = CELLS[i]!;
      expect(figure.tagName).toBe('circle');
      const drawn = numbers(figure, ['cx', 'cy', 'r']);
      [x + 0.5, y + 0.5, 0.45].forEach((want, k) => expect(drawn[k]).toBeCloseTo(want, 5));
    });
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
