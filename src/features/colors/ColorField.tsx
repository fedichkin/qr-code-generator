import { useEffect, useId, useRef, type CSSProperties } from 'react';
import { matchingSwatch, type Swatch } from '@/core/colors';
import { relativeLuminance } from '@/core/readability';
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
  /**
   * An optional first option of the swatch group that follows another color (eye-style SCR-01:
   * "Same as module color"). While `selected`, no swatch is checked and the hex field and the
   * picker show `color`, changing with it.
   */
  readonly follow?: FollowOption;
}

export interface FollowOption {
  readonly label: string;
  /** The followed color, shown in the option's circle whether or not it is chosen. */
  readonly color: HexColor;
  readonly selected: boolean;
  /** Also called when the option is chosen again: the parent then discards typed text. */
  readonly onSelect: () => void;
}

/** A white ✓ reads better than a dark one below this luminance: both give 4.6:1 at it. */
const DARK_SWATCH = 0.179;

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
  follow,
}: ColorFieldProps) {
  const name = useId();
  const fieldId = useId();
  const slotId = useId();
  const fieldRef = useRef<HTMLInputElement>(null);
  const pickerRef = useRef<HTMLInputElement>(null);
  const following = follow?.selected === true;
  const shown = following ? follow.color : applied;
  const checked = following ? null : matchingSwatch(swatches, shown);

  const isCommitPending = useCommitOnOutsidePointer(fieldRef, draft !== null, () => onCommit());

  // The picker is uncontrolled (sad §11 R5): a silently skipped color mid-drag must not fight the
  // native panel. After every render it shows the applied color — also after a refused `change`.
  useEffect(() => {
    if (pickerRef.current && pickerRef.current.value !== shown) {
      pickerRef.current.value = shown;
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
      <div className={styles.controls}>
        <div className={styles.swatches}>
          {follow && (
            <div className={`${styles.cell} ${styles.followCell}`}>
              <input
                id={`${name}-follow`}
                className={styles.radio}
                type="radio"
                name={name}
                value="follow"
                checked={following}
                onChange={follow.onSelect}
                // A checked radio fires no `change`: choosing it again still discards typed text.
                onClick={following ? follow.onSelect : undefined}
              />
              <label
                htmlFor={`${name}-follow`}
                className={styles.follow}
                style={{ '--swatch': follow.color } as CSSProperties}
              >
                <span className={styles.followDot} aria-hidden="true" />
                <span className={styles.followName}>{follow.label}</span>
                {following && (
                  <span className={styles.followCheck} aria-hidden="true" data-check>
                    ✓
                  </span>
                )}
              </label>
            </div>
          )}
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
                  className={
                    relativeLuminance(swatch.color) < DARK_SWATCH
                      ? `${styles.swatch} ${styles.dark}`
                      : styles.swatch
                  }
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
            defaultValue={shown}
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
              value={draft ?? shown}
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
                // Focus moving to a pressed control whose click will commit (F3; c3-redesign review F2).
                if (!isCommitPending()) onCommit();
              }}
            />
          </div>
        </div>
      </div>
      <p id={slotId} className={styles.slot} aria-live="polite">
        {message ? <span key={messageKey}>{colorMessage(message)}</span> : null}
      </p>
    </fieldset>
  );
}
