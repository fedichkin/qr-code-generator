import type { PreviewState } from '@/core/preview';
import styles from './QrPreview.module.css';

export interface QrPreviewProps {
  readonly state: PreviewState['kind'];
  /** Markup from core `renderSvg` only — it never contains visitor content (ADR-0006). */
  readonly svg: string | null;
}

/** Fixed accessible names: they never repeat the visitor's content (spec §6.1). */
const LABEL: Record<QrPreviewProps['state'], string> = {
  current: 'QR code for your text',
  demo: 'Example QR code',
  stale: 'Outdated QR code',
  none: 'No QR code',
};

const BAND: Partial<Record<QrPreviewProps['state'], string>> = {
  demo: 'Example',
  stale: 'Outdated',
};

/**
 * The preview square in four states (ADR-0004). The same wrapper stays mounted across states and
 * the square has a fixed size, so a state change never shifts the layout.
 */
export function QrPreview({ state, svg }: QrPreviewProps) {
  const band = BAND[state];
  const showCode = state !== 'none' && svg !== null;

  return (
    <div role="img" aria-label={LABEL[state]} className={`${styles.root} ${styles[state]}`}>
      {showCode && <div className={styles.code} dangerouslySetInnerHTML={{ __html: svg }} />}
      {band && (
        <div className={styles.band} aria-hidden="true">
          {band}
        </div>
      )}
      {state === 'none' && (
        <span className={styles.empty} aria-hidden="true">
          No code
        </span>
      )}
    </div>
  );
}
