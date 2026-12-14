import { describe, expect, expectTypeOf, it } from 'vitest';
import { DEFAULT_STYLE, type HexColor, type StyleSettings } from '../style';
import {
  PUPIL_BACKGROUND,
  SAME_COLORS,
  applyColor,
  followModuleColor,
  resetColors,
  swapColors,
  type ColorPairError,
} from './index';

const c = (value: string) => value as HexColor;

function style(
  moduleColor: string,
  backgroundColor: string,
  eyePupilColor: string | null = null,
): StyleSettings {
  return Object.freeze({
    ...DEFAULT_STYLE,
    moduleColor: c(moduleColor),
    backgroundColor: c(backgroundColor),
    eyePupilColor: eyePupilColor === null ? null : c(eyePupilColor),
  });
}

function refusal(result: ReturnType<typeof applyColor>): string | null {
  return result.ok ? null : result.error.code;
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

  it('returns a custom pupil to "same as module color" and keeps every shape', () => {
    const before = Object.freeze({
      ...style('#2a1e16', '#fcd5b5', '#c8553d'),
      dotShape: 'circle',
      eyeFrameShape: 'rounded',
      eyePupilShape: 'circle',
    } as const);

    expect(resetColors(before)).toEqual({
      ...before,
      moduleColor: '#000000',
      backgroundColor: '#ffffff',
      eyePupilColor: null,
    });
  });
});

describe('applyColor — pupil invariant (AC-04)', () => {
  it('applies a custom pupil color that differs from the background', () => {
    const before = style('#000000', '#ffffff');
    expect(applyColor(before, 'pupil', c('#c8553d'))).toEqual({
      ok: true,
      value: { ...before, eyePupilColor: '#c8553d' },
    });
  });

  it('applies a custom pupil color equal to the module color — it stays custom', () => {
    const before = style('#000000', '#ffffff');
    expect(applyColor(before, 'pupil', c('#000000'))).toEqual({
      ok: true,
      value: { ...before, eyePupilColor: '#000000' },
    });
  });

  it.each(['#ffffff', '#FFFFFF'])(
    'refuses pupil ← %s equal to the background, ignoring case',
    (color) => {
      const result = applyColor(style('#000000', '#ffffff', '#c8553d'), 'pupil', c(color));
      expect(refusal(result)).toBe(PUPIL_BACKGROUND);
      expect(result.ok || result.error.message).toBe(
        'The pupil color and the background color must differ.',
      );
    },
  );

  it.each(['#c8553d', '#C8553D'])(
    'refuses background ← %s equal to the custom pupil, ignoring case',
    (color) => {
      expect(
        refusal(applyColor(style('#000000', '#ffffff', '#c8553d'), 'background', c(color))),
      ).toBe(PUPIL_BACKGROUND);
    },
  );

  it('reports only same-colors when a background breaks both invariants', () => {
    const before = style('#2a1e16', '#ffffff', '#2a1e16');
    expect(refusal(applyColor(before, 'background', c('#2A1E16')))).toBe(SAME_COLORS);
  });

  it('does not check the pupil invariant while the pupil follows the module color', () => {
    expect(refusal(applyColor(style('#2a1e16', '#ffffff'), 'background', c('#2a1e16')))).toBe(
      SAME_COLORS,
    );
    expect(refusal(applyColor(style('#2a1e16', '#ffffff'), 'background', c('#c8553d')))).toBeNull();
  });

  it('lets a module color change leave a custom pupil as it is, even when they become equal', () => {
    const before = style('#000000', '#ffffff', '#c8553d');
    expect(applyColor(before, 'module', c('#c8553d'))).toEqual({
      ok: true,
      value: { ...before, moduleColor: '#c8553d' },
    });
  });

  it('does not mutate the input style', () => {
    const before = style('#000000', '#ffffff');
    applyColor(before, 'pupil', c('#123456'));
    expect(before.eyePupilColor).toBeNull();
  });
});

describe('followModuleColor', () => {
  it('returns the pupil to "same as module color" and keeps everything else', () => {
    const before = style('#2a1e16', '#fcd5b5', '#c8553d');
    expect(followModuleColor(before)).toEqual({ ...before, eyePupilColor: null });
  });

  it('keeps a following pupil following', () => {
    expect(followModuleColor(DEFAULT_STYLE)).toEqual(DEFAULT_STYLE);
  });
});

describe('swapColors — pupil rules (AC-06)', () => {
  it('keeps a following pupil following, so it takes the new module color', () => {
    expect(swapColors(style('#000000', '#ffffff')).eyePupilColor).toBeNull();
  });

  it('keeps a custom pupil that differs from the old module color', () => {
    expect(swapColors(style('#000000', '#ffffff', '#c8553d'))).toEqual(
      style('#ffffff', '#000000', '#c8553d'),
    );
  });

  it('returns a custom pupil equal to the old module color to following, without blocking', () => {
    expect(swapColors(style('#000000', '#ffffff', '#000000'))).toEqual(
      style('#ffffff', '#000000', null),
    );
    expect(swapColors(style('#2A1E16', '#ffffff', '#2a1e16')).eyePupilColor).toBeNull();
  });

  it('looks as before after a double swap that sent the pupil back to following', () => {
    const before = style('#000000', '#ffffff', '#000000');
    const twice = swapColors(swapColors(before));

    expect(twice).toEqual(style('#000000', '#ffffff', null));
    // The drawn pupil color is the same as before the swaps — the pupil now follows the modules.
    expect(twice.eyePupilColor ?? twice.moduleColor).toBe(before.eyePupilColor);
  });

  it('never leaves the pupil equal to the new background', () => {
    for (const pupil of [null, '#000000', '#c8553d', '#ffffff'] as const) {
      if (pupil === '#ffffff') continue; // the invariant forbids this input
      const after = swapColors(style('#000000', '#ffffff', pupil));
      expect((after.eyePupilColor ?? after.moduleColor).toLowerCase()).not.toBe(
        after.backgroundColor.toLowerCase(),
      );
    }
  });
});

describe('applyColor error codes (review F6)', () => {
  it('names exactly the two pair invariants, so the UI maps every code without a fallback', () => {
    expectTypeOf<ColorPairError['code']>().toEqualTypeOf<
      typeof SAME_COLORS | typeof PUPIL_BACKGROUND
    >();
    const result = applyColor(style('#000000', '#ffffff'), 'module', c('#ffffff'));
    if (result.ok) throw new Error('expected the same-colors error');
    expectTypeOf(result.error).toEqualTypeOf<ColorPairError>();
    expect(result.error.code).toBe(SAME_COLORS);
  });
});
