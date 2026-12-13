import { INVALID_HEX, PUPIL_BACKGROUND, SAME_COLORS } from '@/core/colors';

export type ColorMessage = typeof INVALID_HEX | typeof SAME_COLORS | typeof PUPIL_BACKGROUND;

/** Page text per `CoreError.code` (screens.md SCR-01 microtext); `CoreError.message` is never shown. */
const TEXT: Record<ColorMessage, string> = {
  [INVALID_HEX]: 'Enter 3 or 6 hex digits, with or without #, like #ff6633.',
  [SAME_COLORS]: 'Module and background colors must be different.',
  [PUPIL_BACKGROUND]: 'Pupil and background colors must be different.',
};

export function colorMessage(code: ColorMessage): string {
  return TEXT[code];
}

/** Whether `code` is one of the color explanations this feature shows. */
export function isColorMessage(code: string): code is ColorMessage {
  return Object.hasOwn(TEXT, code);
}
