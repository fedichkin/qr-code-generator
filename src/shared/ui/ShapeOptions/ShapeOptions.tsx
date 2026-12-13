import { useId, type ChangeEvent, type ReactNode } from 'react';
import styles from './ShapeOptions.module.css';

export interface ShapeOptionsProps<T extends string> {
  /** The visible group name, rendered as a heading inside the `<legend>`. */
  readonly legend: string;
  /** The legend heading level; 2 by default (a top-level settings block). */
  readonly headingLevel?: 2 | 3;
  /** Every option in UI order. */
  readonly values: readonly T[];
  readonly selected: T;
  readonly renderThumbnail: (value: T) => ReactNode;
  readonly label: (value: T) => string;
  /**
   * The raw `value` of the chosen radio. It is not trusted: the feature checks it with its own
   * guard and ignores anything outside its set (the trust boundary stays in the feature).
   */
  readonly onChoose: (value: string) => void;
}

/**
 * A group of native radio cards (eye-style ADR-0001): a `<fieldset>` with a heading legend, each
 * card a thumbnail, a visible name and a ✓ on the chosen one. Moved from `DotShapeSettings`
 * without behaviour changes; thumbnails and names come from the feature.
 */
export function ShapeOptions<T extends string>({
  legend,
  headingLevel = 2,
  values,
  selected,
  renderThumbnail,
  label,
  onChoose,
}: ShapeOptionsProps<T>) {
  const name = useId();
  const Heading = headingLevel === 3 ? 'h3' : 'h2';

  const choose = (event: ChangeEvent<HTMLInputElement>) => onChoose(event.currentTarget.value);

  return (
    <fieldset className={styles.root}>
      <legend className={headingLevel === 3 ? styles.legendNested : styles.legend}>
        <Heading className={headingLevel === 3 ? styles.titleNested : styles.title}>
          {legend}
        </Heading>
      </legend>
      <div className={styles.options}>
        {values.map((value) => {
          const id = `${name}-${value}`;
          const checked = selected === value;
          return (
            <div key={value} className={styles.cell}>
              <input
                id={id}
                className={styles.radio}
                type="radio"
                name={name}
                value={value}
                checked={checked}
                onChange={choose}
              />
              <label htmlFor={id} className={styles.card}>
                {renderThumbnail(value)}
                <span className={styles.name}>{label(value)}</span>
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
