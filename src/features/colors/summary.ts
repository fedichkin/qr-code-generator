import {
  BACKGROUND_SWATCHES,
  MODULE_SWATCHES,
  PUPIL_SWATCHES,
  matchingSwatch,
  type Swatch,
} from '@/core/colors';
import type { HexColor, StyleSettings } from '@/core/style';

export const SAME_AS_MODULE = 'Same as module color';

export interface ColorSummary {
  /** The drawn colors: modules, background, pupil. */
  readonly colors: readonly [module: HexColor, background: HexColor, pupil: HexColor];
  /** The same three choices in words, for a screen reader (AC-13). */
  readonly text: string;
}

const nameOf = (swatches: readonly Swatch[], color: HexColor) =>
  matchingSwatch(swatches, color)?.name ?? color;

/** What the Colors accordion says about the applied colors (c3-redesign AC-03). */
export function colorSummary(style: StyleSettings): ColorSummary {
  const { moduleColor, backgroundColor, eyePupilColor } = style;
  return {
    colors: [moduleColor, backgroundColor, eyePupilColor ?? moduleColor],
    text: [
      nameOf(MODULE_SWATCHES, moduleColor),
      nameOf(BACKGROUND_SWATCHES, backgroundColor),
      eyePupilColor === null ? SAME_AS_MODULE : nameOf(PUPIL_SWATCHES, eyePupilColor),
    ].join(', '),
  };
}
