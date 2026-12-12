import { useId, type ChangeEvent } from 'react';
import { DOT_SHAPES, isDotShape, type StyleSettings } from '@/core/style';
import styles from './DotShapeSettings.module.css';
import { SHAPE_LABELS } from './labels';
import { ShapeThumbnail } from './ShapeThumbnail';

export interface DotShapeSettingsProps {
  readonly style: StyleSettings;
  /** Only ever called with a `dotShape` that passed `isDotShape` (sad §5). */
  readonly onStyleChange: (style: StyleSettings) => void;
}

/**
 * The Dot shape block (screens.md SCR-01): one radio group over `DOT_SHAPES`, each card a thumbnail
 * and a visible name. No local state — the applied shape comes down in `style`.
 */
export function DotShapeSettings({ style, onStyleChange }: DotShapeSettingsProps) {
  const name = useId();

  const choose = (event: ChangeEvent<HTMLInputElement>) => {
    const { value } = event.currentTarget;
    // The trust boundary (spec §6.1): a value outside the set is silently ignored.
    if (!isDotShape(value) || value === style.dotShape) return;
    onStyleChange({ ...style, dotShape: value });
  };

  return (
    <fieldset className={styles.root}>
      <legend className={styles.legend}>
        <h2 className={styles.title}>Dot shape</h2>
      </legend>
      <div className={styles.options}>
        {DOT_SHAPES.map((shape) => {
          const id = `${name}-${shape}`;
          const checked = style.dotShape === shape;
          return (
            <div key={shape} className={styles.cell}>
              <input
                id={id}
                className={styles.radio}
                type="radio"
                name={name}
                value={shape}
                checked={checked}
                onChange={choose}
              />
              <label htmlFor={id} className={styles.card}>
                <ShapeThumbnail shape={shape} />
                <span className={styles.name}>{SHAPE_LABELS[shape]}</span>
                {checked && (
                  <span className={styles.check} aria-hidden="true" data-check>
                    ✓
                  </span>
                )}
              </label>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
