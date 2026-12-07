import { useEffect, useId, useRef, useState } from 'react';
import { EXPORT_FILE_NAMES, exportScale } from '@/core/export';
import type { PreviewState } from '@/core/preview';
import { renderSvg } from '@/core/render';
import type { StyleSettings } from '@/core/style';
import { rasterizePng, saveBlob } from './browserDownload';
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
  const [preparing, setPreparing] = useState(false);
  const region = useRef<HTMLDivElement>(null);
  const announceTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Bumped per PNG and on unmount: a result for an older token is dropped (AC-03). */
  const generation = useRef(0);
  /** The props as they are now — a PNG result is keyed to them, not to the click-time snapshot. */
  const latest = useRef({ preview, style });

  useEffect(() => {
    latest.current = { preview, style };
  }, [preview, style]);

  useEffect(
    () => () => {
      generation.current++;
      clearTimeout(announceTimer.current);
    },
    [],
  );

  const available = preview.kind === 'current' && !preparing;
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
    setShown({ result: next, ...latest.current });
    announce(announcement(next));
  }

  function downloadSvg() {
    if (!available || preview.kind !== 'current') return;
    const svg = renderSvg(preview.code, style, { size: exportScale(preview.code).side });
    saveBlob(new Blob([svg], { type: 'image/svg+xml' }), EXPORT_FILE_NAMES.svg);
    finish('svg-sent');
  }

  async function downloadPng() {
    if (!available || preview.kind !== 'current') return;
    // Props are immutable snapshots: later edits create new objects, so this PNG encodes the
    // content as it was at the click (AC-05).
    const { code } = preview;
    const token = ++generation.current;
    setShown(null);
    setPreparing(true);
    try {
      const { side } = exportScale(code);
      const png = await rasterizePng(renderSvg(code, style, { size: side }), side);
      if (token !== generation.current) return;
      if (png.ok) saveBlob(png.value, EXPORT_FILE_NAMES.png);
      finish(png.ok ? 'png-sent' : png.error.code);
    } catch {
      // Any unexpected throw is a failed PNG, so the actions come back (AC-03).
      if (token === generation.current) finish('png-failed');
    } finally {
      if (token === generation.current) setPreparing(false);
    }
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
          onClick={() => void downloadPng()}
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
