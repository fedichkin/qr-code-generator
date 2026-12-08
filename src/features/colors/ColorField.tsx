import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { matchingSwatch, type Swatch } from '@/core/colors';
import type { HexColor } from '@/core/style';
import styles from './ColorField.module.css';
import { colorMessage, type ColorMessage } from './messages';
import { useCommitOnOutsidePointer } from './useCommitOnOutsidePointer';

export interface ColorFieldProps {
  readonly legend: string;
  readonly pickerLabel: string;
  readonly swatches: readonly Swatch[];
  readonly applied: HexColor;
  /** Unapplied text of the hex field; `null` shows the applied color. */
  readonly draft: string | null;
  readonly message: ColorMessage | null;
  /** Changes when the same message is given again, so the slot is announced again. */
  readonly messageKey?: number;
  readonly onSwatch: (color: HexColor) => void;
  readonly onPickerInput: (value: string) => void;
  readonly onPickerChange: (value: string) => void;
  readonly onDraftChange: (text: string) => void;
  /** Finishes typing; `explicit` is an Enter, which retries a text that was refused before. */
  readonly onCommit: (explicit?: boolean) => void;
}

/**
 * One color of the pair (screens.md SCR-01): a radio group of swatches, the system color picker,
 * the hex field and its explanation slot. Controlled: the parent applies colors through core and
 * decides the message; this component only renders and reports.
 */
export function ColorField({
  legend,
  pickerLabel,
  swatches,
  applied,
  draft,
  message,
  messageKey = 0,
  onSwatch,
  onPickerInput,
  onPickerChange,
  onDraftChange,
  onCommit,
}: ColorFieldProps) {
  const name = useId();
  const fieldId = useId();
  const slotId = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const checked = matchingSwatch(swatches, applied);

  const isOwnCommitPressed = useCommitOnOutsidePointer(fieldRef, draft !== null, () => onCommit());

  // The picker is uncontrolled (sad §11 R5): a silently skipped color mid-drag must not fight the
  // native panel. After every render it shows the applied color — also after a refused `change`.
  useEffect(() => {
    if (pickerRef.current && pickerRef.current.value !== applied) {
      pickerRef.current.value = applied;
    }
  });

  // React does not tell `change` (the pick is finished) from `input` (dragging): listen natively.
  const latestPickerChange = useRef(onPickerChange);
  useEffect(() => {
    latestPickerChange.current = onPickerChange;
  });
  useEffect(() => {
    const picker = pickerRef.current;
    if (!picker) return;
    const handler = () => latestPickerChange.current(picker.value);
    picker.addEventListener('change', handler);
    return () => picker.removeEventListener('change', handler);
  }, []);

  return (
    <fieldset className={styles.root}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.swatches}>
        {swatches.map((swatch) => {
          const id = `${name}-${swatch.color.slice(1)}`;
          const isChecked = checked?.color === swatch.color;
          return (
            <div key={swatch.color} className={styles.cell}>
              <input
                id={id}
                className={styles.radio}
                type="radio"
                name={name}
                value={swatch.color}
                checked={isChecked}
                onChange={() => onSwatch(swatch.color)}
                // A checked radio fires no `change`: choosing it again still discards typed text
                // and its explanation (AC-04). An unchecked one is handled by `onChange` alone.
                onClick={isChecked ? () => onSwatch(swatch.color) : undefined}
              />
              <label
                htmlFor={id}
                className={styles.swatch}
                style={{ '--swatch': swatch.color } as CSSProperties}
              >
                <span className={styles.visuallyHidden}>
                  {swatch.name} {swatch.color}
                </span>
                <span className={styles.check} aria-hidden="true">
                  ✓
                </span>
              </label>
            </div>
          );
        })}
      </div>
      <div className={styles.row}>
        <input
          ref={pickerRef}
          className={styles.picker}
          type="color"
          aria-label={pickerLabel}
          defaultValue={applied}
          onChange={(event) => onPickerInput(event.target.value)}
        />
        <div className={styles.hex}>
          <label className={styles.label} htmlFor={fieldId}>
            Hex code
          </label>
          <input
            ref={fieldRef}
            id={fieldId}
            className={styles.field}
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            value={draft ?? applied}
            aria-describedby={slotId}
            aria-invalid={message === 'invalid-hex' ? true : undefined}
            onChange={(event) => onDraftChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                onCommit(true);
              }
            }}
            onBlur={() => {
              // Focus moving to a pressed Reset / Swap: that button commits first itself (F3).
              if (!isOwnCommitPressed()) onCommit();
            }}
          />
        </div>
      </div>
      <p
        id={slotId}
        className={message ? `${styles.slot} ${styles.slotFilled}` : styles.slot}
        aria-live="polite"
      >
        {message ? <span key={messageKey}>{colorMessage(message)}</span> : null}
      </p>
    </fieldset>
  );
}
