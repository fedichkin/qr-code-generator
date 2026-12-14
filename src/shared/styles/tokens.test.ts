import { describe, expect, it } from 'vitest';
import { contrastRatio } from '@/test/contrast';
import css from './tokens.css?raw';

function token(name: string): string {
  const match = new RegExp(`${name}:\\s*(#[0-9a-f]{3,6})\\b`, 'i').exec(css);
  if (!match?.[1]) throw new Error(`Token ${name} is not defined as a hex color in tokens.css`);
  return match[1];
}

describe('contrastRatio', () => {
  it('gives 21:1 for black on white and 1:1 for a color on itself', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#fdf8f3', '#fdf8f3')).toBe(1);
  });
});

describe('--color-swatch-border (WCAG 1.4.11)', () => {
  it.each(['--color-bg', '--color-surface', '--color-surface-muted'])(
    'has at least 3:1 against %s',
    (surface) => {
      const ratio = contrastRatio(token('--color-swatch-border'), token(surface));
      expect(ratio, `${surface}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
    },
  );
});

describe('--color-text on dot-shape thumbnails and the chosen card (WCAG 1.4.11)', () => {
  it.each(['--color-bg', '--color-surface', '--color-surface-muted'])(
    'has at least 3:1 against %s',
    (surface) => {
      const ratio = contrastRatio(token('--color-text'), token(surface));
      expect(ratio, `${surface}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
    },
  );
});

describe('--color-text-muted on eye thumbnails (eye-style sad §8, WCAG 1.4.11)', () => {
  it.each(['--color-bg', '--color-surface', '--color-surface-muted'])(
    'has at least 3:1 against %s',
    (surface) => {
      const ratio = contrastRatio(token('--color-text-muted'), token(surface));
      expect(ratio, `${surface}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(3);
    },
  );
});
