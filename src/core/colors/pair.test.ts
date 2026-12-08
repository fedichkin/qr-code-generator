import { describe, expect, it } from 'vitest';
import { DEFAULT_STYLE, type HexColor, type StyleSettings } from '../style';
import { SAME_COLORS, applyColor, resetColors, swapColors } from './index';

const c = (value: string) => value as HexColor;

function style(moduleColor: string, backgroundColor: string): StyleSettings {
  return Object.freeze({
    ...DEFAULT_STYLE,
    moduleColor: c(moduleColor),
    backgroundColor: c(backgroundColor),
  });
}

describe('applyColor', () => {
  it('applies a background color that differs from the module color', () => {
    const before = style('#2a1e16', '#ffffff');
    expect(applyColor(before, 'background', c('#fcd5b5'))).toEqual({
      ok: true,
      value: { ...before, backgroundColor: '#fcd5b5' },
    });
  });

  it('applies a module color that differs from the background color', () => {
    const before = style('#000000', '#ffffff');
    expect(applyColor(before, 'module', c('#ff6b35'))).toEqual({
      ok: true,
      value: { ...before, moduleColor: '#ff6b35' },
    });
  });

  it.each([
    ['background', '#2a1e16'],
    ['background', '#2A1E16'],
  ] as const)('refuses %s ← %s when it equals the module color, ignoring case', (target, color) => {
    const result = applyColor(style('#2a1e16', '#ffffff'), target, c(color));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe(SAME_COLORS);
  });

  it('refuses a module color that equals the background color', () => {
    const result = applyColor(style('#000000', '#FCD5B5'), 'module', c('#fcd5b5'));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('same-colors');
  });

  it('re-applies the already-applied color unchanged', () => {
    const before = style('#2a1e16', '#ffffff');
    expect(applyColor(before, 'module', c('#2a1e16'))).toEqual({ ok: true, value: before });
  });

  it('does not mutate the input style', () => {
    const before = style('#000000', '#ffffff');
    applyColor(before, 'module', c('#123456'));
    expect(before.moduleColor).toBe('#000000');
  });
});

describe('swapColors', () => {
  it('swaps the module and background colors and keeps the other fields', () => {
    const before = style('#2a1e16', '#fcd5b5');
    expect(swapColors(before)).toEqual({
      ...before,
      moduleColor: '#fcd5b5',
      backgroundColor: '#2a1e16',
    });
  });

  it('returns the starting pair when applied twice', () => {
    const before = style('#2a1e16', '#fcd5b5');
    expect(swapColors(swapColors(before))).toEqual(before);
  });

  it('never produces equal colors from a different pair', () => {
    const after = swapColors(style('#000000', '#ffffff'));
    expect(after.moduleColor).not.toBe(after.backgroundColor);
  });

  it('keeps eyePupilColor as it was', () => {
    expect(swapColors(style('#2a1e16', '#fcd5b5')).eyePupilColor).toBeNull();
  });
});

describe('resetColors', () => {
  it('restores black modules on white and keeps the other fields', () => {
    const before = Object.freeze({ ...style('#2a1e16', '#fcd5b5'), eyePupilColor: null });
    expect(resetColors(before)).toEqual({
      ...before,
      moduleColor: '#000000',
      backgroundColor: '#ffffff',
    });
    expect(before.moduleColor).toBe('#2a1e16');
  });

  it('returns the standard pair when the colors are already standard', () => {
    expect(resetColors(DEFAULT_STYLE)).toEqual(DEFAULT_STYLE);
  });
});
