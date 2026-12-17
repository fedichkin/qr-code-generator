import { contrastRatio as coreContrastRatio } from '@/core/readability';
import type { HexColor } from '@/core/style';

/** WCAG 2 contrast ratio of two `#rgb` / `#rrggbb` colors (test-only wrapper over the core). */
export function contrastRatio(a: string, b: string): number {
  return coreContrastRatio(asHex(a), asHex(b));
}

function asHex(color: string): HexColor {
  if (!/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(color)) throw new Error(`Not a hex color: ${color}`);
  return color as HexColor;
}
