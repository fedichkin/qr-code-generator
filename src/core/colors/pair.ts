import { err, ok, type CoreError, type Result } from '../result';
import { DEFAULT_STYLE, type HexColor, type StyleSettings } from '../style';

/** The error code for a color that would equal the other color of the pair (spec AC-05). */
export const SAME_COLORS = 'same-colors';

export type ColorTarget = 'module' | 'background';

const FIELD = { module: 'moduleColor', background: 'backgroundColor' } as const;
const OTHER = { module: 'backgroundColor', background: 'moduleColor' } as const;

/**
 * The only way a single color enters `StyleSettings` (sad.md §8): the invariant
 * "module color ≠ background color" is checked here, case-insensitively.
 */
export function applyColor(
  style: StyleSettings,
  target: ColorTarget,
  color: HexColor,
): Result<StyleSettings, CoreError> {
  if (color.toLowerCase() === style[OTHER[target]].toLowerCase()) {
    return err({
      code: SAME_COLORS,
      message: 'The module color and the background color must differ.',
    });
  }
  return ok({ ...style, [FIELD[target]]: color });
}

/** Swaps the two applied colors; they always differ, so the result keeps the invariant. */
export function swapColors(style: StyleSettings): StyleSettings {
  return { ...style, moduleColor: style.backgroundColor, backgroundColor: style.moduleColor };
}

/** Restores black on white; shapes and `eyePupilColor` stay as they were. */
export function resetColors(style: StyleSettings): StyleSettings {
  return {
    ...style,
    moduleColor: DEFAULT_STYLE.moduleColor,
    backgroundColor: DEFAULT_STYLE.backgroundColor,
  };
}
