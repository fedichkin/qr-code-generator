import { useId } from 'react';
import styles from './ContentInput.module.css';

export type ContentInputError = 'too-long';

export interface ContentInputProps {
  readonly value: string;
  readonly error: ContentInputError | null;
  readonly onChange: (value: string) => void;
}

const ERROR_TEXT: Record<ContentInputError, string> = {
  'too-long': 'Text is too long for a QR code. Shorten it to update the code.',
};

/**
 * The C3 MainInput on the hero: the content field in its card plus an always-present, height-reserved explanation slot (ADR-0004).
 * The slot is a polite live region: its text appears when an error starts and clears when it ends,
 * so a screen reader announces it once per appearance, not on every keystroke (AC-11).
 */
export function ContentInput({ value, error, onChange }: ContentInputProps) {
  const fieldId = useId();
  const slotId = useId();

  return (
    <div>
      <div className={styles.card}>
        <label className={styles.label} htmlFor={fieldId}>
          Text or link
        </label>
        <textarea
          id={fieldId}
          className={styles.field}
          value={value}
          placeholder="Type or paste text or a link…"
          autoComplete="off"
          spellCheck={false}
          autoCorrect="off"
          autoCapitalize="off"
          aria-describedby={slotId}
          aria-invalid={error ? true : undefined}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
      <p id={slotId} className={styles.slot} aria-live="polite">
        {error ? ERROR_TEXT[error] : null}
      </p>
    </div>
  );
}
