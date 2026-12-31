import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { editorReducer, initialEditorState, isTooLong } from '@/core/preview';
import { encodeContent } from '@/core/qr';
import { assessReadability, READABILITY_THRESHOLD } from '@/core/readability';
import { renderSvg } from '@/core/render';
import type { StyleSettings } from '@/core/style';
import { ColorSettings, COMMITS_DRAFTS_ON_CLICK, colorSummary } from '@/features/colors';
import { ContentInput } from '@/features/content-input';
import { DotShapeSettings, dotShapeName } from '@/features/dot-shape';
import { BarPngAction, DownloadActions, useDownloadController } from '@/features/download-qr';
import { EyeShapeSettings, eyeShapeNames } from '@/features/eye-shape';
import { PreviewBar, type PreviewBarPart } from '@/features/preview-bar';
import { QrPreview } from '@/features/qr-preview';
import { ReadabilityWarning, WarningSummary } from '@/features/readability-warning';
import { Icon } from '@/shared/ui/Icon';
import { Accordion, ColorDots } from './accordion';
import styles from './App.module.css';
import { holdScrollAnchor, trimScrollRoom } from './scroll-anchor';

/** The demo code encodes this page's own address; encoded once per load (sad.md §8). */
const demo = encodeContent(new URL(import.meta.env.BASE_URL, location.origin).href);
const DEMO_CODE = demo.ok ? demo.value : null;

type SettingsId = 'colors' | 'shapes';

export function App() {
  // The field and the preview change in one dispatch, so in one React commit (ADR-0003).
  const [state, dispatch] = useReducer(editorReducer, undefined, () => initialEditorState());
  const { preview, style, settledStyle } = state;
  /** The open accordion; kept nowhere else, so a reload opens «Colors» again (AC-14). */
  const [openId, setOpenId] = useState<SettingsId | null>('colors');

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

  const cardRef = useRef<HTMLElement>(null);
  const squareRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const warningRef = useRef<HTMLDivElement>(null);
  const settingsRef = useRef<HTMLDivElement>(null);
  const restoreAnchor = useRef<(() => void) | null>(null);
  /** The hold of the header pressed in this very click, for a second change the click may bring. */
  const pressedHeader = useRef<(() => void) | null>(null);

  /*
   * On a phone the warning in the card pushes the settings down. While the card's actions are above
   * the screen or under the preview bar, the control in use is held where it is; while they are
   * visible, the code and the actions stay put and the page below makes room (ADR-0002) — the card is
   * held, as at the end of the page a warning that goes would bring it down (review H1). A typed
   * color applied by a press on an accordion header holds that header instead, wherever the actions
   * are: both changes come before one paint (AC-03).
   */
  function changeStyle(next: StyleSettings, options?: { readonly interim?: boolean }) {
    dispatch({ type: 'styleChanged', style: next, interim: options?.interim });
    if (pressedHeader.current) {
      restoreAnchor.current = pressedHeader.current;
      return;
    }
    const settings = settingsRef.current!;
    const inUse = settings.contains(document.activeElement) ? document.activeElement! : settings;
    const bar = document.querySelector('[data-preview-bar="shown"]');
    // While a hex field has focus the bar is there but not seen (AC-08): it covers nothing.
    const barSeen = bar !== null && getComputedStyle(bar).visibility === 'visible';
    const covered = barSeen ? bar.getBoundingClientRect().bottom : 0;
    const actionsGone = actionsRef.current!.getBoundingClientRect().bottom <= covered;
    restoreAnchor.current = holdScrollAnchor(actionsGone ? inUse : cardRef.current!);
  }

  /** Closing the panel above must not move the pressed header from under the finger (AC-03). */
  function toggle(id: SettingsId, button: HTMLButtonElement) {
    const hold = holdScrollAnchor(button);
    restoreAnchor.current = hold;
    pressedHeader.current = hold;
    // Added last, so it runs after the listener that commits a typed color at the end of this very
    // click. A timer would not do: the browser may handle the next key press before it.
    window.addEventListener('click', () => (pressedHeader.current = null), { once: true });
    setOpenId((open) => (open === id ? null : id));
  }

  // After every render: a hold serves the one change it was taken for, even one that changed nothing.
  useLayoutEffect(() => {
    restoreAnchor.current?.();
    restoreAnchor.current = null;
  });

  useEffect(() => {
    // The on-screen keyboard takes some of the height too, but gives it back: the room stays for then.
    const resized = () => {
      if (!document.activeElement?.matches("input[type='text'], textarea")) trimScrollRoom();
    };
    window.addEventListener('scroll', trimScrollRoom, { passive: true });
    window.addEventListener('resize', resized);
    return () => {
      window.removeEventListener('scroll', trimScrollRoom);
      window.removeEventListener('resize', resized);
    };
  }, []);

  /**
   * From the preview bar back to the card: its top, so the whole code shows — or, after a tap on the
   * warning, every reason, which on a small screen means the bottom of a card taller than it.
   * `scrollIntoView` would keep the room reserved for the bar (scroll-padding-top), and by then the
   * bar is gone. Only where the screen is so low that the code would still be above it does the bar
   * stay: then the warning starts below the bar.
   */
  function showPreview(tapped: PreviewBarPart) {
    const card = cardRef.current!;
    const { top, bottom } = card.getBoundingClientRect();
    const toBottom = bottom - document.documentElement.clientHeight;
    let toWarning = Math.max(top, toBottom);
    if (squareRef.current!.getBoundingClientRect().bottom <= toWarning) {
      const reserved = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const warningTop = warningRef.current!.getBoundingClientRect().top;
      toWarning = Math.min(toWarning, warningTop - reserved);
    }
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollBy({
      top: tapped === 'warning' ? toWarning : top,
      behavior: calm ? 'instant' : 'smooth',
    });
    card.focus({ preventScroll: true });
  }

  const colors = colorSummary(style);
  const shapes = [dotShapeName(style), ...eyeShapeNames(style)].join(' · ');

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
        <section ref={cardRef} className={styles.card} aria-label="Preview" tabIndex={-1}>
          <div ref={squareRef}>
            <QrPreview state={preview.kind} svg={svg} />
          </div>
          <div ref={actionsRef}>
            <DownloadActions preview={preview} style={style} controller={controller} />
          </div>
          <div ref={warningRef} className={styles.warning}>
            <ReadabilityWarning reasons={reasons} settledReasons={settledReasons} />
          </div>
        </section>
        <div ref={settingsRef} className={styles.settings} {...{ [COMMITS_DRAFTS_ON_CLICK]: '' }}>
          <h2 className={styles.heading}>Pick a look</h2>
          <Accordion
            headingLevel={3}
            openId={openId}
            onToggle={toggle}
            items={[
              {
                id: 'colors',
                title: 'Colors',
                summary: <ColorDots colors={colors.colors} />,
                summaryText: colors.text,
                content: <ColorSettings style={style} onStyleChange={changeStyle} />,
              },
              {
                id: 'shapes',
                title: 'Shapes',
                summary: shapes,
                summaryText: shapes,
                content: (
                  <div className={styles.shapes}>
                    <DotShapeSettings style={style} onStyleChange={changeStyle} />
                    <EyeShapeSettings style={style} onStyleChange={changeStyle} />
                  </div>
                ),
              },
            ]}
          />
          <p className={styles.privacy}>
            <Icon name="lock" size={16} />
            Runs in your browser. Nothing is uploaded.
          </p>
        </div>
      </div>
      <PreviewBar
        target={squareRef}
        thumbnail={<QrPreview state={preview.kind} svg={svg} variant="thumbnail" />}
        action={<BarPngAction controller={controller} />}
        warning={reasons.length > 0 ? <WarningSummary reasons={reasons} /> : null}
        onShowPreview={showPreview}
      />
    </main>
  );
}
