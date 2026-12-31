import type { CSSProperties } from 'react';
import styles from './ColorDots.module.css';

/** The drawn summary of «Colors»: overlapping dots, in the order of the words read for them. */
export function ColorDots({ colors }: { readonly colors: readonly string[] }) {
  return (
    <span className={styles.dots}>
      {colors.map((color, i) => (
        <span
          key={i}
          className={styles.dot}
          data-color={color}
          // Set through the CSSOM by React, as in ColorField: the CSP refuses only markup styles.
          style={{ '--swatch': color } as CSSProperties}
        />
      ))}
    </span>
  );
}
