import { describe, expect, it } from 'vitest';
import { DEFAULT_STYLE, type HexColor } from '@/core/style';
import { colorSummary } from './index';

const hex = (color: string) => color as HexColor;

describe('colorSummary (c3-redesign AC-03, AC-13)', () => {
  it('gives the module, background and pupil colors and their names, in that order', () => {
    expect(colorSummary(DEFAULT_STYLE)).toEqual({
      colors: ['#000000', '#ffffff', '#000000'],
      text: 'Black, White, Same as module color',
    });
  });

  it('names a swatch whatever the letter case, and a color of its own by its hex code', () => {
    const style = {
      ...DEFAULT_STYLE,
      moduleColor: hex('#7A1F2B'),
      backgroundColor: hex('#fff6dc'),
      eyePupilColor: hex('#ff6b35'),
    };
    expect(colorSummary(style)).toEqual({
      colors: ['#7A1F2B', '#fff6dc', '#ff6b35'],
      text: 'Burgundy, Cream, #ff6b35',
    });
  });

  it('shows the module color for a pupil that follows it', () => {
    const style = { ...DEFAULT_STYLE, moduleColor: hex('#123456'), eyePupilColor: null };
    expect(colorSummary(style)).toEqual({
      colors: ['#123456', '#ffffff', '#123456'],
      text: '#123456, White, Same as module color',
    });
  });

  it('names a pupil set to the module color itself, not "Same as module color"', () => {
    const style = {
      ...DEFAULT_STYLE,
      moduleColor: hex('#2a1e16'),
      eyePupilColor: hex('#2a1e16'),
    };
    expect(colorSummary(style).text).toBe('Espresso, White, Espresso');
  });
});
