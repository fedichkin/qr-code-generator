import { describe, expect, it } from 'vitest';
import { BACKGROUND_SWATCHES, MODULE_SWATCHES } from '@/core/colors';
import type { HexColor } from '@/core/style';
import { contrastRatio, relativeLuminance } from './contrast';

const hex = (value: string) => value as HexColor;

function swatchColor(group: readonly { name: string; color: HexColor }[], name: string): HexColor {
  const found = group.find((s) => s.name === name);
  if (!found) throw new Error(`No swatch ${name}`);
  return found.color;
}

describe('relativeLuminance (WCAG 2)', () => {
  it('is 0 for black and 1 for white', () => {
    expect(relativeLuminance(hex('#000000'))).toBe(0);
    expect(relativeLuminance(hex('#ffffff'))).toBeCloseTo(1, 10);
  });

  it('linearises sRGB with the 0.2126 / 0.7152 / 0.0722 weights', () => {
    expect(relativeLuminance(hex('#ff0000'))).toBeCloseTo(0.2126, 10);
    expect(relativeLuminance(hex('#00ff00'))).toBeCloseTo(0.7152, 10);
    expect(relativeLuminance(hex('#0000ff'))).toBeCloseTo(0.0722, 10);
    expect(relativeLuminance(hex('#808080'))).toBeCloseTo(0.2158605, 6);
  });
});

describe('contrastRatio (WCAG 2)', () => {
  it('gives 21:1 for black on white', () => {
    expect(contrastRatio(hex('#000000'), hex('#ffffff'))).toBeCloseTo(21, 10);
  });

  it('gives about 1.15:1 for Blush on Cream', () => {
    expect(contrastRatio(hex('#fbe1e1'), hex('#fff6dc'))).toBeCloseTo(1.15, 2);
  });

  it('gives about 5.09:1 for the Rust module swatch on the Apricot background swatch', () => {
    const rust = swatchColor(MODULE_SWATCHES, 'Rust');
    const apricot = swatchColor(BACKGROUND_SWATCHES, 'Apricot');
    expect(contrastRatio(rust, apricot)).toBeCloseTo(5.09, 2);
  });

  it('is symmetric', () => {
    const a = hex('#9a3b12');
    const b = hex('#fcd5b5');
    expect(contrastRatio(a, b)).toBe(contrastRatio(b, a));
  });

  it('ignores hex letter case', () => {
    expect(contrastRatio(hex('#FBE1E1'), hex('#FFF6DC'))).toBe(
      contrastRatio(hex('#fbe1e1'), hex('#fff6dc')),
    );
  });

  it('treats #rgb and #rrggbb alike', () => {
    expect(contrastRatio(hex('#000'), hex('#fff'))).toBe(
      contrastRatio(hex('#000000'), hex('#ffffff')),
    );
  });

  it('gives 1:1 for colors of equal luminance', () => {
    expect(contrastRatio(hex('#777777'), hex('#777777'))).toBe(1);
    expect(contrastRatio(hex('#ABCDEF'), hex('#abcdef'))).toBe(1);
  });

  it('is not rounded', () => {
    const ratio = contrastRatio(hex('#9a3b12'), hex('#fcd5b5'));
    expect(ratio).not.toBe(Math.round(ratio * 100) / 100);
  });
});
