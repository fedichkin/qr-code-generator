import { useEffect, useMemo, useReducer, useRef } from 'react';
import { editorReducer, initialEditorState, isTooLong } from '@/core/preview';
import { encodeContent } from '@/core/qr';
import { assessReadability, READABILITY_THRESHOLD } from '@/core/readability';
import { renderSvg } from '@/core/render';
import { ColorSettings } from '@/features/colors';
import { ContentInput } from '@/features/content-input';
import { DotShapeSettings } from '@/features/dot-shape';
import { DownloadActions } from '@/features/download-qr';
import { EyeShapeSettings } from '@/features/eye-shape';
import { QrPreview } from '@/features/qr-preview';
import {
  COLLAPSES_WARNING,
  ReadabilityWarning,
  useCollapseWarningWhileVisible,
} from '@/features/readability-warning';
import styles from './App.module.css';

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

  // The desktop warning hangs below the real bottom of the download actions (review F7): their
  // height goes to --actions-height through the CSSOM, never a style attribute, so the CSP stays
  // strict. Until the first measure the CSS falls back to --actions-block-size.
  const actionsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const actions = actionsRef.current;
    if (!actions || typeof ResizeObserver === 'undefined') return;
    const root = document.documentElement.style;
    const observer = new ResizeObserver(([entry]) => {
      const height = entry?.borderBoxSize?.[0]?.blockSize ?? actions.getBoundingClientRect().height;
      root.setProperty('--actions-height', `${height}px`);
    });
    observer.observe(actions);
    return () => {
      observer.disconnect();
      root.removeProperty('--actions-height');
    };
  }, []);
  // On a phone the warning collapses to its title while the download actions are on screen, so it
  // never covers them (readability-warning ADR-0002, review R4-3).
  useCollapseWarningWhileVisible(actionsRef);

  return (
    <main>
      {/*
        DOM order = phone order (qr-colors ADR-0003): input → preview → warning → settings →
        actions; the warning follows the code it is about (readability-warning ADR-0002).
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
      <div className={styles.editor}>
        <div className={styles.preview}>
          <QrPreview state={preview.kind} svg={svg} />
        </div>
        <div className={styles.warning}>
          <ReadabilityWarning reasons={reasons} settledReasons={settledReasons} />
        </div>
        <div className={styles.settings} {...COLLAPSES_WARNING}>
          <ColorSettings
            style={style}
            onStyleChange={(next, options) =>
              dispatch({ type: 'styleChanged', style: next, interim: options?.interim })
            }
          />
          <DotShapeSettings
            style={style}
            onStyleChange={(next) => dispatch({ type: 'styleChanged', style: next })}
          />
          <EyeShapeSettings
            style={style}
            onStyleChange={(next) => dispatch({ type: 'styleChanged', style: next })}
          />
        </div>
        <div ref={actionsRef} className={styles.actions} {...COLLAPSES_WARNING}>
          <DownloadActions preview={preview} style={style} />
        </div>
      </div>
    </main>
  );
}
