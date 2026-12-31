import type { ReadabilityReason } from '@/core/readability';
import { Icon } from '@/shared/ui/Icon';
import { reasonSentence, reasonText } from './messages';
import styles from './WarningSummary.module.css';

export interface WarningSummaryProps {
  /** The reasons of the current style, as the card's panel shows them. */
  readonly reasons: readonly ReadabilityReason[];
}

/**
 * The readability warning in the phone's preview bar (c3-redesign AC-06): the only reason in full,
 * or the first one's sentence and how many more there are. The card shows them all and is the only
 * one that announces; this copy has no live region.
 */
export function WarningSummary({ reasons }: WarningSummaryProps) {
  const [first, ...others] = reasons;
  if (!first) return null;
  return (
    <span className={styles.root}>
      <Icon name="alert-circle" className={styles.icon} />
      <span className={styles.text}>
        {others.length === 0 ? reasonText(first) : reasonSentence(first)}
      </span>
      {others.length > 0 && <span className={styles.more}>+{others.length}</span>}
    </span>
  );
}
