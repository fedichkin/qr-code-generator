import { useId } from 'react';
import type { PreviewState } from '@/core/preview';
import type { StyleSettings } from '@/core/style';
import { Button } from '@/shared/ui/Button';
import styles from './DownloadActions.module.css';
import { useDownloadController, type DownloadController } from './useDownloadController';

export interface DownloadActionsProps {
  readonly preview: PreviewState;
  readonly style: StyleSettings;
  /** Shared with the preview bar; without it the component makes its own (ADR-0006). */
  readonly controller?: DownloadController;
}

export function DownloadActions({ preview, style, controller }: DownloadActionsProps) {
  return controller ? (
    <Actions controller={controller} />
  ) : (
    <OwnControllerActions preview={preview} style={style} />
  );
}

function OwnControllerActions({ preview, style }: DownloadActionsProps) {
  return <Actions controller={useDownloadController(preview, style)} />;
}

/**
 * The two download buttons, the status line under them and a hidden live region (screens.md
 * §SCR-01). Unavailable buttons use `aria-disabled`, not `disabled`, so they stay in the Tab order
 * and their reason is read with their name (AC-08).
 */
function Actions({ controller }: { readonly controller: DownloadController }) {
  const statusId = useId();
  const { available, message, downloadSvg, downloadPng, liveRegionRef } = controller;

  return (
    <div className={styles.root}>
      <p className={styles.caption}>Download</p>
      <div className={styles.buttons}>
        <Button
          variant="primary"
          size="lg"
          icon="download"
          aria-label="Download PNG"
          aria-disabled={!available || undefined}
          aria-describedby={statusId}
          onClick={() => void downloadPng()}
        >
          PNG
        </Button>
        <Button
          variant="outline"
          size="lg"
          icon="download"
          aria-label="Download SVG"
          aria-disabled={!available || undefined}
          aria-describedby={statusId}
          onClick={downloadSvg}
        >
          SVG
        </Button>
      </div>
      {/* A new text is a new line element: centred text does not count as text that moved (CLS). */}
      <p
        key={message?.text}
        id={statusId}
        className={`${styles.status} ${message ? styles[message.tone] : ''}`}
      >
        {message?.text}
      </p>
      <div ref={liveRegionRef} className={styles.live} aria-live="polite" aria-atomic="true" />
    </div>
  );
}
