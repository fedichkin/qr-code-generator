import type { EyeFrameShape, EyePupilShape } from '@/core/style';

/**
 * Visible names of the eye shapes (screens.md SCR-01 microtext). `Record`s so that removing a
 * shape from its union after failed scans (spec AC-09) is a compile error here too.
 */
export const FRAME_LABELS: Readonly<Record<EyeFrameShape, string>> = Object.freeze({
  square: 'Square',
  rounded: 'Rounded',
  circle: 'Circle',
});

export const PUPIL_LABELS: Readonly<Record<EyePupilShape, string>> = Object.freeze({
  square: 'Square',
  rounded: 'Rounded',
  circle: 'Circle',
});
