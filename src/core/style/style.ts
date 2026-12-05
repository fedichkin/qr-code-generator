/**
 * QR style settings (ADR-0007): a flat, typed record. QR colors are export data, not the UI theme,
 * so they live here as core constants rather than in tokens.css.
 */

declare const hexColorBrand: unique symbol;

/** A string that passed `isHexColor`: strictly `#rrggbb` (ADR-0006 — it lands in an SVG attribute). */
export type HexColor = string & { readonly [hexColorBrand]: true };

/** Step 5 will widen this union. */
export type DotShape = 'square';
/** Step 6 will widen this union. */
export type EyeFrameShape = 'square';
/** Step 6 will widen this union. */
export type EyePupilShape = 'square';

export interface StyleSettings {
  readonly moduleColor: HexColor;
  /** Temporary default until roadmap decision D1. */
  readonly backgroundColor: HexColor;
  readonly dotShape: DotShape;
  readonly eyeFrameShape: EyeFrameShape;
  readonly eyePupilShape: EyePupilShape;
  /** `null` means "same as moduleColor". */
  readonly eyePupilColor: HexColor | null;
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function isHexColor(value: string): value is HexColor {
  return HEX_COLOR.test(value);
}

function hex(value: string): HexColor {
  if (!isHexColor(value)) {
    throw new Error(`Invalid built-in color constant: ${value}`);
  }
  return value;
}

export const DEFAULT_STYLE: StyleSettings = Object.freeze({
  moduleColor: hex('#000000'),
  backgroundColor: hex('#ffffff'),
  dotShape: 'square',
  eyeFrameShape: 'square',
  eyePupilShape: 'square',
  eyePupilColor: null,
});
