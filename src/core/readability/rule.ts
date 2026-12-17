import type { HexColor, StyleSettings } from '../style';
import { contrastRatio, relativeLuminance } from './contrast';

/** Which side of the background's luminance a color lies on; equal luminance counts as darker. */
export type Side = 'darker' | 'lighter';

/**
 * One readability risk (ADR-0001). The contrast reasons carry the color's side so the hint never
 * advises a change that lowers the contrast further; mixed polarity carries the pupil's side.
 */
export type ReadabilityReason =
  | { readonly kind: 'module-contrast'; readonly side: Side }
  | { readonly kind: 'inversion' }
  | { readonly kind: 'pupil-contrast'; readonly side: Side }
  | { readonly kind: 'mixed-polarity'; readonly pupilSide: Side };

/** -1 darker than the background, 0 equal luminance, 1 lighter. */
function polarity(color: HexColor, background: HexColor): -1 | 0 | 1 {
  return Math.sign(relativeLuminance(color) - relativeLuminance(background)) as -1 | 0 | 1;
}

function sideOf(polarityValue: -1 | 0 | 1): Side {
  return polarityValue === 1 ? 'lighter' : 'darker';
}

/**
 * The readability reasons of a style, in the fixed order of spec §5: low module contrast,
 * inversion, low pupil contrast, mixed polarity. An unrounded contrast below `threshold` is low;
 * one equal to it is not. The pupil pair counts only for an own pupil color unlike the modules'.
 */
export function assessReadability(
  style: StyleSettings,
  threshold: number,
): readonly ReadabilityReason[] {
  const { moduleColor, backgroundColor, eyePupilColor } = style;
  const reasons: ReadabilityReason[] = [];

  const modules = polarity(moduleColor, backgroundColor);
  if (contrastRatio(moduleColor, backgroundColor) < threshold) {
    reasons.push({ kind: 'module-contrast', side: sideOf(modules) });
  }
  if (modules === 1) reasons.push({ kind: 'inversion' });

  if (eyePupilColor === null || eyePupilColor.toLowerCase() === moduleColor.toLowerCase()) {
    return reasons;
  }
  const pupil = polarity(eyePupilColor, backgroundColor);
  if (contrastRatio(eyePupilColor, backgroundColor) < threshold) {
    reasons.push({ kind: 'pupil-contrast', side: sideOf(pupil) });
  }
  // Opposite sides of the background; equal luminance has no polarity of its own.
  if (modules * pupil === -1) {
    reasons.push({ kind: 'mixed-polarity', pupilSide: sideOf(pupil) });
  }
  return reasons;
}
