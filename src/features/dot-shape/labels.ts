import type { DotShape } from '@/core/style';

/**
 * Visible name of every dot shape (screens.md SCR-01 microtext). A `Record` so that removing a
 * shape from `DotShape` after failed scans (spec AC-05) is a compile error here too.
 */
export const SHAPE_LABELS: Readonly<Record<DotShape, string>> = Object.freeze({
  square: 'Square',
  rounded: 'Rounded',
  circle: 'Circle',
});
