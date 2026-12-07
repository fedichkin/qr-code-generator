import { useEffect, useId, useRef, useState } from 'react';
import { EXPORT_FILE_NAMES, exportScale } from '@/core/export';
import type { PreviewState } from '@/core/preview';
import { renderSvg } from '@/core/render';
import type { StyleSettings } from '@/core/style';
import { saveBlob } from './browserDownload';
import styles from './DownloadActions.module.css';
import { announcement, statusMessage, type DownloadResult } from './statusMessage';

export interface DownloadActionsProps {
  readonly preview: PreviewState;
  readonly style: StyleSettings;
}

/** A result belongs to the props it was produced for; any later change of them clears it (AC-09). */
interface ShownResult {
  readonly result: DownloadResult;
  readonly preview: PreviewState;
  readonly style: StyleSettings;
}

/**
 * The two download buttons, the status line under them and a hidden live region (screens.md
 * §SCR-01). Unavailable buttons use `aria-disabled`, not `disabled`, so they stay in the Tab order
 * and their reason is read with their name (AC-08).
 */
export function DownloadActions({ preview, style }: DownloadActionsProps) {
  const statusId = useId();
  const [shown, setShown] = useState<ShownResult | null>(null);
  const region = useRef<HTMLDivElement>(null);
  const announceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(announceTimer.current), []);

  const available = preview.kind === 'current';
  const result = shown && shown.preview === preview && shown.style === style ? shown.result : null;
  const message = statusMessage(preview.kind, result);

  /** Clear first, then write, so the same text twice is announced twice — and only once each. */
  function announce(text: string) {
    const node = region.current;
    if (!node) return;
    node.textContent = '';
    clearTimeout(announceTimer.current);
    announceTimer.current = setTimeout(() => {
      node.textContent = text;
    }, 50);
  }

  function finish(next: DownloadResult) {
    setShown({ result: next, preview, style });
    announce(announcement(next));
  }

  function downloadSvg() {
    if (preview.kind !== 'current') return;
    const svg = renderSvg(preview.code, style, { size: exportScale(preview.code).side });
    saveBlob(new Blob([svg], { type: 'image/svg+xml' }), EXPORT_FILE_NAMES.svg);
    finish('svg-sent');
  }

  return (
    <div className={styles.root}>
      <div className={styles.buttons}>
        <button
          type="button"
          className={styles.button}
          aria-disabled={!available || undefined}
          aria-describedby={statusId}
          onClick={downloadSvg}
        >
          Download SVG
        </button>
        <button
          type="button"
          className={styles.button}
          aria-disabled={!available || undefined}
          aria-describedby={statusId}
        >
          Download PNG
        </button>
      </div>
      <p id={statusId} className={`${styles.status} ${message ? styles[message.tone] : ''}`}>
        {message?.text}
      </p>
      <div ref={region} className={styles.live} aria-live="polite" aria-atomic="true" />
    </div>
  );
}
