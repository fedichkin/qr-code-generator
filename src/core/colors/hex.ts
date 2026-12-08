import { err, ok, type CoreError, type Result } from '../result';
import { isHexColor, type HexColor } from '../style';

/** The error code for text that is not a color in the accepted notation (spec AC-04). */
export const INVALID_HEX = 'invalid-hex';

const HEX_TEXT = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;

/**
 * The single trust boundary from a visitor's text (hex field, `<input type="color">` value) to a
 * `HexColor` (sad.md §8): trims whitespace, accepts 3 or 6 hex digits with or without `#`, and
 * returns `#rrggbb` in lower case. Anything else is `invalid-hex` — never a throw.
 */
export function parseHexColor(text: string): Result<HexColor, CoreError> {
  const digits = HEX_TEXT.exec(text.trim())?.[1];
  const full = digits?.length === 3 ? [...digits].map((d) => d + d).join('') : digits;
  const color = `#${full ?? ''}`.toLowerCase();
  return isHexColor(color)
    ? ok(color)
    : err({ code: INVALID_HEX, message: 'A color is 3 or 6 hex digits, with or without "#".' });
}
