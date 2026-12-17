import { useId } from 'react';
import type { ReadabilityReason } from '@/core/readability';
import { reasonText, WARNING_TITLE } from './messages';
import styles from './ReadabilityWarning.module.css';

export interface ReadabilityWarningProps {
  /** The reasons of the applied style, in core's fixed order (ADR-0001). */
  readonly reasons: readonly ReadabilityReason[];
}

/**
 * The visible readability banner (screens.md SCR-01): plain text, no live region, no focus stop
 * and no close button. It renders only with at least one reason.
 */
export function ReadabilityWarning({ reasons }: ReadabilityWarningProps) {
  const headingId = useId();
  if (reasons.length === 0) return null;
  return (
    <section className={styles.banner} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        {WARNING_TITLE}
      </h2>
      {/* `role` restores list semantics in VoiceOver Safari under `list-style: none`. */}
      <ul role="list" className={styles.reasons}>
        {reasons.map((reason) => (
          <li key={reason.kind}>{reasonText(reason)}</li>
        ))}
      </ul>
    </section>
  );
}
