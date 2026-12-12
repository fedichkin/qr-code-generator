import type { DotShape } from '@/core/style';
import styles from './ShapeThumbnail.module.css';

export interface ShapeThumbnailProps {
  readonly shape: DotShape;
}

function assertNever(value: never): never {
  throw new Error(`Unhandled shape: ${String(value)}`);
}

/** The figure of one module, with the geometry of `src/core/render/shapes.ts` (sad §8). */
function figure(shape: DotShape) {
  switch (shape) {
    case 'square':
      return <rect width="1" height="1" />;
    case 'rounded':
      return <rect width="1" height="1" rx="0.25" />;
    case 'circle':
      return <circle cx="0.5" cy="0.5" r="0.5" />;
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
    <svg className={styles.thumbnail} viewBox="0 0 1 1" aria-hidden="true">
      {figure(shape)}
    </svg>
  );
}
