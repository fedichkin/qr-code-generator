import type { DotShape } from '@/core/style';
import styles from './ShapeThumbnail.module.css';

export interface ShapeThumbnailProps {
  readonly shape: DotShape;
}

function assertNever(value: never): never {
  throw new Error(`Unhandled shape: ${String(value)}`);
}

/** Cells of a 3×3 field, checkerwise, as in C3: a few dots show a shape better than one. */
const CELLS = [
  [0, 0],
  [2, 0],
  [1, 1],
  [0, 2],
  [2, 2],
] as const;
/** The part of its cell a dot takes here, so that neighbours do not merge at 18 px. */
const DOT = 0.9;
const GAP = (1 - DOT) / 2;

/** One module in the cell (x, y), with the proportions of `src/core/render/shapes.ts` (sad §8). */
function figure(shape: DotShape, x: number, y: number) {
  const key = `${x}-${y}`;
  const square = { x: x + GAP, y: y + GAP, width: DOT, height: DOT };
  switch (shape) {
    case 'square':
      return <rect key={key} {...square} />;
    case 'rounded':
      return <rect key={key} {...square} rx={0.25 * DOT} />;
    case 'circle':
      return <circle key={key} cx={x + 0.5} cy={y + 0.5} r={DOT / 2} />;
    default:
      return assertNever(shape);
  }
}

/**
 * A decorative thumbnail of a dot shape (sad §8 «Мініатюри форм»). Coloured by the UI token through
 * its CSS Module class — never by the visitor's colours, and never with `style=` (CSP).
 */
export function ShapeThumbnail({ shape }: ShapeThumbnailProps) {
  return (
    <svg className={styles.thumbnail} viewBox="0 0 3 3" aria-hidden="true">
      {CELLS.map(([x, y]) => figure(shape, x, y))}
    </svg>
  );
}
