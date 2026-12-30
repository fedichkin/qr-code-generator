import { useEffect, useLayoutEffect, useMemo, useReducer, useRef } from 'react';
import { editorReducer, initialEditorState, isTooLong } from '@/core/preview';
import { encodeContent } from '@/core/qr';
import { assessReadability, READABILITY_THRESHOLD } from '@/core/readability';
import { renderSvg } from '@/core/render';
import type { StyleSettings } from '@/core/style';
import { ColorSettings } from '@/features/colors';
import { ContentInput } from '@/features/content-input';
import { DotShapeSettings } from '@/features/dot-shape';
import { DownloadActions, useDownloadController } from '@/features/download-qr';
import { EyeShapeSettings } from '@/features/eye-shape';
import { QrPreview } from '@/features/qr-preview';
import { ReadabilityWarning } from '@/features/readability-warning';
import { Icon } from '@/shared/ui/Icon';
import styles from './App.module.css';
import { holdScrollAnchor } from './scroll-anchor';

/** The demo code encodes this page's own address; encoded once per load (sad.md §8). */
const demo = encodeContent(new URL(import.meta.env.BASE_URL, location.origin).href);
const DEMO_CODE = demo.ok ? demo.value : null;

export function App() {
  // The field and the preview change in one dispatch, so in one React commit (ADR-0003).
  const [state, dispatch] = useReducer(editorReducer, undefined, () => initialEditorState());
  const { preview, style, settledStyle } = state;

  const svg = useMemo(() => {
    switch (preview.kind) {
      case 'current':
      case 'stale':
        return renderSvg(preview.code, style);
      case 'demo':
        return DEMO_CODE && renderSvg(DEMO_CODE, style);
      case 'none':
        return null;
    }
  }, [preview, style]);

  // The rule runs in the same render as the preview (readability-warning sad.md §4): the banner
  // follows `style`, the announcement only the finished change (ADR-0003).
  const reasons = useMemo(() => assessReadability(style, READABILITY_THRESHOLD), [style]);
  const settledReasons = useMemo(
    () => assessReadability(settledStyle, READABILITY_THRESHOLD),
    [settledStyle],
  );

  // A back/forward restore from the bfcache must not bring the content back (AC-10).
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) dispatch({ type: 'reset' });
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  const controller = useDownloadController(preview, style);

  const actionsRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const restoreAnchor = useRef<(() => void) | null>(null);

  /*
   * On a phone the warning in the card pushes the settings down. While the card's actions are above
   * the screen, the control in use is held where it is; while they are visible, the code and the
   * actions stay put and the page below makes room (ADR-0002).
   */
  function changeStyle(next: StyleSettings, options?: { readonly interim?: boolean }) {
    const settings = settingsRef.current!;
    const inUse = settings.contains(document.activeElement) ? document.activeElement! : settings;
    const actionsGone = actionsRef.current!.getBoundingClientRect().bottom <= 0;
    restoreAnchor.current = actionsGone ? holdScrollAnchor(inUse) : null;
    dispatch({ type: 'styleChanged', style: next, interim: options?.interim });
  }

  useLayoutEffect(() => {
    restoreAnchor.current?.();
    restoreAnchor.current = null;
  }, [style]);

  return (
    <main>
      {/*
        DOM order = phone order (c3-redesign AC-02): field → preview card (code → download actions →
        warning, ADR-0002) → «Pick a look» → privacy line.
      */}
      <div className={styles.hero}>
        <div className={styles.heroContent}>
          <h1 className={styles.title}>Make a QR code</h1>
          <p className={styles.lead}>
            Paste a link or fill in a form, pick a look, download. Free, private, no sign-up.
          </p>
          <ContentInput
            value={state.content}
            error={isTooLong(state) ? 'too-long' : null}
            onChange={(content) => dispatch({ type: 'contentChanged', content })}
          />
        </div>
      </div>
      <div className={styles.columns}>
        {/* Named and focusable by script, not by Tab: the preview bar brings the visitor back here. */}
        <section className={styles.card} aria-label="Preview" tabIndex={-1}>
          <QrPreview state={preview.kind} svg={svg} />
          <div ref={actionsRef}>
            <DownloadActions preview={preview} style={style} controller={controller} />
          </div>
          <div className={styles.warning}>
            <ReadabilityWarning reasons={reasons} settledReasons={settledReasons} />
          </div>
        </section>
        <div ref={settingsRef} className={styles.settings}>
          <h2 className={styles.heading}>Pick a look</h2>
          <ColorSettings style={style} onStyleChange={changeStyle} />
          <DotShapeSettings style={style} onStyleChange={changeStyle} />
          <EyeShapeSettings style={style} onStyleChange={changeStyle} />
          <p className={styles.privacy}>
            <Icon name="lock" />
            Runs in your browser. Nothing is uploaded.
          </p>
        </div>
      </div>
    </main>
  );
}
