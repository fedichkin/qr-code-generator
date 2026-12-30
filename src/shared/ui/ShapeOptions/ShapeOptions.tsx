import { useId, type ChangeEvent, type ReactNode } from 'react';
import styles from './ShapeOptions.module.css';

export interface ShapeOptionsProps<T extends string> {
  /** The visible group name, rendered as a heading inside the `<legend>`. */
  readonly legend: string;
  /** The legend heading level: 4 by default (a block of an accordion), 5 for a group inside one. */
  readonly headingLevel?: 4 | 5;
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
 * A group of native radio pills (eye-style ADR-0001): a `<fieldset>` with a heading legend, each
 * pill a thumbnail, a visible name and a ✓ on the chosen one. Moved from `DotShapeSettings`
 * without behaviour changes; thumbnails and names come from the feature.
 */
export function ShapeOptions<T extends string>({
  legend,
  headingLevel = 4,
  values,
  selected,
  renderThumbnail,
  label,
  onChoose,
}: ShapeOptionsProps<T>) {
  const name = useId();
  const Heading = headingLevel === 5 ? 'h5' : 'h4';

  const choose = (event: ChangeEvent<HTMLInputElement>) => onChoose(event.currentTarget.value);

  return (
    <fieldset className={styles.root}>
      <legend className={styles.legend}>
        <Heading className={headingLevel === 5 ? styles.titleNested : styles.title}>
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
              <label htmlFor={id} className={styles.pill}>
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
