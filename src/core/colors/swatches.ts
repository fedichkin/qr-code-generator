import { isHexColor, type HexColor } from '../style';

export interface Swatch {
  readonly name: string;
  readonly color: HexColor;
}

function swatch(name: string, color: string): Swatch {
  if (!isHexColor(color)) {
    throw new Error(`Invalid built-in swatch color: ${color}`);
  }
  return Object.freeze({ name, color });
}

/**
 * Six per color, the standard one first (sad.md §8). QR colors are export data, so these are core
 * constants, not tokens. Each module swatch has ≥ 4.5:1 on white, each background ≥ 4.5:1 with black.
 */
export const MODULE_SWATCHES: readonly Swatch[] = Object.freeze([
  swatch('Black', '#000000'),
  swatch('Espresso', '#2a1e16'),
  swatch('Burgundy', '#7a1f2b'),
  swatch('Rust', '#9a3b12'),
  swatch('Olive', '#4a5a1c'),
  swatch('Plum', '#4b2a4f'),
]);

/** The module swatches without Black (eye-style ADR-0002): a pupil that stands out from the modules. */
export const PUPIL_SWATCHES: readonly Swatch[] = Object.freeze(MODULE_SWATCHES.slice(1));

export const BACKGROUND_SWATCHES: readonly Swatch[] = Object.freeze([
  swatch('White', '#ffffff'),
  swatch('Cream', '#fff6dc'),
  swatch('Peach', '#fde8d7'),
  swatch('Apricot', '#fcd5b5'),
  swatch('Blush', '#fbe1e1'),
  swatch('Sage', '#e3eedb'),
]);

/** The swatch of this group whose color is the applied one (case-insensitive), or `null`. */
export function matchingSwatch(swatches: readonly Swatch[], color: HexColor): Swatch | null {
  const wanted = color.toLowerCase();
  return swatches.find((s) => s.color.toLowerCase() === wanted) ?? null;
}
