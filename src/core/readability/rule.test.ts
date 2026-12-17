import { describe, expect, it } from 'vitest';
import { BACKGROUND_SWATCHES, MODULE_SWATCHES, PUPIL_SWATCHES } from '@/core/colors';
import { DEFAULT_STYLE, type HexColor, type StyleSettings } from '@/core/style';
import { contrastRatio } from './contrast';
import { assessReadability } from './rule';
import { READABILITY_THRESHOLD } from './threshold';

/** The starting threshold the spec's examples are written for (spec §5, AC-03 (в)). */
const START = 4;

function style(moduleColor: string, backgroundColor: string, eyePupilColor: string | null = null) {
  return {
    ...DEFAULT_STYLE,
    moduleColor: moduleColor as HexColor,
    backgroundColor: backgroundColor as HexColor,
    eyePupilColor: eyePupilColor as HexColor | null,
  } satisfies StyleSettings;
}

describe('assessReadability — spec examples at 4:1', () => {
  it('gives no reasons for black on white', () => {
    expect(assessReadability(DEFAULT_STYLE, START)).toEqual([]);
  });

  it('AC-01: #fbe1e1 modules on #fff6dc → low module contrast, modules darker', () => {
    expect(assessReadability(style('#fbe1e1', '#fff6dc'), START)).toEqual([
      { kind: 'module-contrast', side: 'darker' },
    ]);
  });

  it('AC-02: white on black with the pupil following the modules → inversion only', () => {
    expect(assessReadability(style('#ffffff', '#000000'), START)).toEqual([{ kind: 'inversion' }]);
  });

  it('AC-03 (а): own pupil #fbe1e1 on white → low pupil contrast, pupil darker', () => {
    expect(assessReadability(style('#000000', '#ffffff', '#fbe1e1'), START)).toEqual([
      { kind: 'pupil-contrast', side: 'darker' },
    ]);
  });

  it('AC-03 (б): white on black with pupil #7a1f2b → inversion, then low pupil contrast, pupil lighter', () => {
    expect(assessReadability(style('#ffffff', '#000000', '#7a1f2b'), START)).toEqual([
      { kind: 'inversion' },
      { kind: 'pupil-contrast', side: 'lighter' },
    ]);
  });

  it('AC-03 (в): black on #777777 with a white pupil → mixed polarity only, pupil lighter', () => {
    expect(assessReadability(style('#000000', '#777777', '#ffffff'), START)).toEqual([
      { kind: 'mixed-polarity', pupilSide: 'lighter' },
    ]);
  });

  it('AC-05: #fefefe modules on white → low module contrast, modules darker', () => {
    expect(assessReadability(style('#fefefe', '#ffffff'), START)).toEqual([
      { kind: 'module-contrast', side: 'darker' },
    ]);
  });

  it('gives all four reasons in the fixed order for the worst case', () => {
    expect(assessReadability(style('#999999', '#777777', '#555555'), START)).toEqual([
      { kind: 'module-contrast', side: 'lighter' },
      { kind: 'inversion' },
      { kind: 'pupil-contrast', side: 'darker' },
      { kind: 'mixed-polarity', pupilSide: 'darker' },
    ]);
  });
});

describe('assessReadability — pupil pair', () => {
  it('has no pupil reasons when the pupil follows the modules', () => {
    expect(assessReadability(style('#fbe1e1', '#fff6dc', null), START)).toEqual([
      { kind: 'module-contrast', side: 'darker' },
    ]);
  });

  it('has no pupil reasons when the own pupil color equals the module color in another case', () => {
    expect(assessReadability(style('#fbe1e1', '#fff6dc', '#FBE1E1'), START)).toEqual([
      { kind: 'module-contrast', side: 'darker' },
    ]);
  });
});

describe('assessReadability — threshold boundary', () => {
  const pair = style('#9a3b12', '#fcd5b5');
  const ratio = contrastRatio(pair.moduleColor, pair.backgroundColor);

  it('warns nothing when the unrounded contrast equals the threshold', () => {
    expect(assessReadability(pair, ratio)).toEqual([]);
  });

  it('warns when the contrast is 0.01 below the threshold', () => {
    expect(assessReadability(pair, ratio + 0.01)).toEqual([
      { kind: 'module-contrast', side: 'darker' },
    ]);
  });

  it('applies the same boundary to the pupil pair', () => {
    const withPupil = style('#000000', '#fcd5b5', '#9a3b12');
    expect(assessReadability(withPupil, ratio)).toEqual([]);
    expect(assessReadability(withPupil, ratio + 0.01)).toEqual([
      { kind: 'pupil-contrast', side: 'darker' },
    ]);
  });
});

describe('assessReadability — equal luminance', () => {
  it('treats equal luminance as darker, with no inversion and no mixed polarity', () => {
    expect(assessReadability(style('#777777', '#777777', '#777777'), START)).toEqual([
      { kind: 'module-contrast', side: 'darker' },
    ]);
    expect(assessReadability(style('#000000', '#777777', '#777777'), START)).toEqual([
      { kind: 'pupil-contrast', side: 'darker' },
    ]);
  });

  it('warns about inversion at any contrast, even 21:1', () => {
    expect(assessReadability(style('#ffffff', '#000000', '#ffffff'), START)).toEqual([
      { kind: 'inversion' },
    ]);
  });
});

describe('assessReadability — AC-08: built-in swatches never warn', () => {
  const pupils = [null, ...PUPIL_SWATCHES.map((s) => s.color)];
  const combos = MODULE_SWATCHES.flatMap((m) =>
    BACKGROUND_SWATCHES.flatMap((b) => pupils.map((p) => [m.color, b.color, p] as const)),
  );

  it('covers 216 combinations', () => {
    expect(combos).toHaveLength(216);
  });

  it.each(combos)('%s on %s with pupil %s → no reasons', (m, b, p) => {
    expect(assessReadability(style(m, b, p), READABILITY_THRESHOLD)).toEqual([]);
  });
});
