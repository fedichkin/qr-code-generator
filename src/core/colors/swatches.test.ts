import { describe, expect, it } from 'vitest';
import { contrastRatio } from '@/test/contrast';
import { DEFAULT_STYLE, type HexColor } from '../style';
import { BACKGROUND_SWATCHES, MODULE_SWATCHES, PUPIL_SWATCHES, matchingSwatch } from './index';

describe('swatch sets', () => {
  it('list six module swatches in the sad.md §8 order, standard first', () => {
    expect(MODULE_SWATCHES.map((s) => `${s.name} ${s.color}`)).toEqual([
      'Black #000000',
      'Espresso #2a1e16',
      'Burgundy #7a1f2b',
      'Rust #9a3b12',
      'Olive #4a5a1c',
      'Plum #4b2a4f',
    ]);
    expect(MODULE_SWATCHES[0]?.color).toBe(DEFAULT_STYLE.moduleColor);
  });

  it('list six background swatches in the sad.md §8 order, standard first', () => {
    expect(BACKGROUND_SWATCHES.map((s) => `${s.name} ${s.color}`)).toEqual([
      'White #ffffff',
      'Cream #fff6dc',
      'Peach #fde8d7',
      'Apricot #fcd5b5',
      'Blush #fbe1e1',
      'Sage #e3eedb',
    ]);
    expect(BACKGROUND_SWATCHES[0]?.color).toBe(DEFAULT_STYLE.backgroundColor);
  });

  it.each(MODULE_SWATCHES.map((s) => [s.name, s.color]))(
    'module swatch %s %s has ≥ 4.5:1 on the standard white background',
    (_, color) => {
      expect(contrastRatio(color, DEFAULT_STYLE.backgroundColor)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(BACKGROUND_SWATCHES.map((s) => [s.name, s.color]))(
    'background swatch %s %s has ≥ 4.5:1 with the standard black modules',
    (_, color) => {
      expect(contrastRatio(color, DEFAULT_STYLE.moduleColor)).toBeGreaterThanOrEqual(4.5);
    },
  );

  it('have unique names and are frozen', () => {
    const names = [...MODULE_SWATCHES, ...BACKGROUND_SWATCHES].map((s) => s.name);
    expect(new Set(names).size).toBe(names.length);
    expect(Object.isFrozen(MODULE_SWATCHES)).toBe(true);
    expect(Object.isFrozen(BACKGROUND_SWATCHES)).toBe(true);
  });
});

describe('PUPIL_SWATCHES', () => {
  it('lists the five module swatches without Black, in the same order', () => {
    expect(PUPIL_SWATCHES.map((s) => `${s.name} ${s.color}`)).toEqual([
      'Espresso #2a1e16',
      'Burgundy #7a1f2b',
      'Rust #9a3b12',
      'Olive #4a5a1c',
      'Plum #4b2a4f',
    ]);
    expect(PUPIL_SWATCHES).toEqual(MODULE_SWATCHES.slice(1));
  });

  it('is frozen', () => {
    expect(Object.isFrozen(PUPIL_SWATCHES)).toBe(true);
  });
});

describe('matchingSwatch', () => {
  const c = (value: string) => value as HexColor;

  it('finds the swatch of the applied color', () => {
    expect(matchingSwatch(MODULE_SWATCHES, c('#2a1e16'))?.name).toBe('Espresso');
  });

  it('matches regardless of case', () => {
    expect(matchingSwatch(BACKGROUND_SWATCHES, c('#FCD5B5'))?.name).toBe('Apricot');
  });

  it('returns null for a custom color', () => {
    expect(matchingSwatch(MODULE_SWATCHES, c('#ff6b35'))).toBeNull();
  });

  it('searches only its own group', () => {
    expect(matchingSwatch(MODULE_SWATCHES, c('#fde8d7'))).toBeNull();
  });
});
