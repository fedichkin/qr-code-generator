import { err, ok, type CoreError, type Result } from '../result';
import { DEFAULT_STYLE, type HexColor, type StyleSettings } from '../style';

/** The error code for a color that would equal the other color of the pair (spec AC-05). */
export const SAME_COLORS = 'same-colors';

/** The error code for a pupil color that would equal the background color (eye-style AC-04). */
export const PUPIL_BACKGROUND = 'pupil-background';

/** Why `applyColor` refused a color: one code per pair invariant, so the UI maps each without a fallback. */
export interface ColorPairError extends CoreError {
  readonly code: typeof SAME_COLORS | typeof PUPIL_BACKGROUND;
}

export type ColorTarget = 'module' | 'background' | 'pupil';

const FIELD = {
  module: 'moduleColor',
  background: 'backgroundColor',
  pupil: 'eyePupilColor',
} as const;

const same = (a: HexColor, b: HexColor | null) => b !== null && a.toLowerCase() === b.toLowerCase();

const sameColors = () =>
  err<ColorPairError>({
    code: SAME_COLORS,
    message: 'The module color and the background color must differ.',
  });

const pupilBackground = () =>
  err<ColorPairError>({
    code: PUPIL_BACKGROUND,
    message: 'The pupil color and the background color must differ.',
  });

/**
 * The only way a single color enters `StyleSettings` (sad.md §8, eye-style ADR-0002). Both
 * invariants are checked here, case-insensitively: "module color ≠ background color" and
 * "custom pupil color ≠ background color". A background that breaks both reports only the first.
 */
export function applyColor(
  style: StyleSettings,
  target: ColorTarget,
  color: HexColor,
): Result<StyleSettings, ColorPairError> {
  switch (target) {
    case 'module':
      if (same(color, style.backgroundColor)) return sameColors();
      break;
    case 'background':
      if (same(color, style.moduleColor)) return sameColors();
      if (same(color, style.eyePupilColor)) return pupilBackground();
      break;
    case 'pupil':
      if (same(color, style.backgroundColor)) return pupilBackground();
      break;
  }
  return ok({ ...style, [FIELD[target]]: color });
}

/** Returns the pupil to "same as module color"; never breaks an invariant (modules ≠ background). */
export function followModuleColor(style: StyleSettings): StyleSettings {
  return { ...style, eyePupilColor: null };
}

/**
 * Swaps the two applied colors; they always differ, so the result keeps the pair invariant. A
 * custom pupil equal to the old module color would equal the new background, so it returns to
 * following the module color — the swap is never blocked by the pupil (AC-06).
 */
export function swapColors(style: StyleSettings): StyleSettings {
  return {
    ...style,
    moduleColor: style.backgroundColor,
    backgroundColor: style.moduleColor,
    eyePupilColor: same(style.moduleColor, style.eyePupilColor) ? null : style.eyePupilColor,
  };
}

/** Restores black on white and a pupil that follows the module color; shapes stay as they were. */
export function resetColors(style: StyleSettings): StyleSettings {
  return {
    ...style,
    moduleColor: DEFAULT_STYLE.moduleColor,
    backgroundColor: DEFAULT_STYLE.backgroundColor,
    eyePupilColor: DEFAULT_STYLE.eyePupilColor,
  };
}
