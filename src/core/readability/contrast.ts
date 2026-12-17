import type { HexColor } from '../style';

/** Expands `#rgb` to `rrggbb` (lower case, no `#`). */
function sixDigits(color: HexColor): string {
  const hex = color.slice(1).toLowerCase();
  return hex.length === 3 ? [...hex].map((d) => d + d).join('') : hex;
}

/** One sRGB channel (0–255) linearised per WCAG 2. */
function linear(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

/** WCAG 2 relative luminance of a color: 0 for black, 1 for white. */
export function relativeLuminance(color: HexColor): number {
  const hex = sixDigits(color);
  const channel = (i: number) => linear(parseInt(hex.slice(i, i + 2), 16));
  return 0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
}

/** WCAG 2 contrast ratio of two colors, from 1 to 21, unrounded and symmetric. */
export function contrastRatio(a: HexColor, b: HexColor): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}
