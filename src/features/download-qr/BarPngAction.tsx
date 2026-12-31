import { Button } from '@/shared/ui/Button';
import styles from './BarPngAction.module.css';
import type { DownloadController } from './useDownloadController';

export interface BarPngActionProps {
  /** The card's controller: the same file, the same availability, the same status text. */
  readonly controller: DownloadController;
}

/**
 * The PNG action of the phone's preview bar (c3-redesign ADR-0006). The bar is hidden from screen
 * readers, so there is no accessible name of its own and no live region: the card announces.
 */
export function BarPngAction({ controller }: BarPngActionProps) {
  const { available, message, downloadPng } = controller;
  return (
    <div className={styles.root}>
      <Button
        variant="primary"
        icon="download"
        tabIndex={-1}
        aria-disabled={!available || undefined}
        onClick={() => void downloadPng()}
      >
        PNG
      </Button>
      <p className={`${styles.status} ${message ? styles[message.tone] : ''}`}>{message?.text}</p>
    </div>
  );
}
