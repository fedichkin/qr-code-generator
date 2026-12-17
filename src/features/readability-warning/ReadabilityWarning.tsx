import { useEffect, useId, useRef } from 'react';
import type { ReadabilityReason } from '@/core/readability';
import {
  announcement,
  NO_RISKS_ANNOUNCEMENT,
  reasonsKey,
  reasonText,
  WARNING_TITLE,
} from './messages';
import styles from './ReadabilityWarning.module.css';

export interface ReadabilityWarningProps {
  /** The reasons of the current style, in core's fixed order (ADR-0001): the banner follows them. */
  readonly reasons: readonly ReadabilityReason[];
  /** The reasons of the last finished change (ADR-0003): only these are announced. */
  readonly settledReasons: readonly ReadabilityReason[];
}

/**
 * The readability warning (screens.md SCR-01): a visible banner of plain text — no live region, no
 * focus stop, no close button — and a separate hidden polite live region, present from the first
 * render, that speaks only when the settled set of reasons differs from the last one announced.
 */
export function ReadabilityWarning({ reasons, settledReasons }: ReadabilityWarningProps) {
  const headingId = useId();
  const liveRef = useRef<HTMLDivElement>(null);
  const bannerRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const hasBanner = reasons.length > 0;
  /** The last announced set; the page starts with "no warning" announced. */
  const announcedKey = useRef('');
  const settledKey = reasonsKey(settledReasons);
  const settledText = settledReasons.length > 0 ? announcement(settledReasons) : null;

  useEffect(() => {
    const live = liveRef.current;
    if (!live || settledKey === announcedKey.current) return;
    announcedKey.current = settledKey;
    live.textContent = settledText ?? NO_RISKS_ANNOUNCEMENT;
  }, [settledKey, settledText]);

  // The banner's height keeps keyboard focus clear of it on a phone (scroll-padding-top in App).
  // The title's height alone does the same while the banner is collapsed to its title, which
  // happens in the very step that focus moves, before any resize is observed (App.module.css).
  // Written through the CSSOM, never as a style attribute, so the CSP stays strict.
  useEffect(() => {
    const root = document.documentElement.style;
    const setHeight = (name: string, px: number) => root.setProperty(name, `${px}px`);
    const banner = bannerRef.current;
    const title = titleRef.current;
    if (!hasBanner || !banner || !title || typeof ResizeObserver === 'undefined') {
      setHeight('--warning-height', 0);
      setHeight('--warning-title-height', 0);
      return;
    }
    const observe = (element: HTMLElement, name: string) => {
      const observer = new ResizeObserver(([entry]) => {
        setHeight(
          name,
          entry?.borderBoxSize?.[0]?.blockSize ?? element.getBoundingClientRect().height,
        );
      });
      observer.observe(element);
      return observer;
    };
    const observers = [
      observe(banner, '--warning-height'),
      observe(title, '--warning-title-height'),
    ];
    return () => {
      for (const observer of observers) observer.disconnect();
      setHeight('--warning-height', 0);
      setHeight('--warning-title-height', 0);
    };
  }, [hasBanner]);

  return (
    <>
      {hasBanner && (
        <section ref={bannerRef} className={styles.banner} aria-labelledby={headingId}>
          <h2 ref={titleRef} id={headingId} className={styles.title}>
            {WARNING_TITLE}
          </h2>
          {/* `role` restores list semantics in VoiceOver Safari under `list-style: none`. */}
          <ul role="list" className={styles.reasons}>
            {reasons.map((reason) => (
              <li key={reason.kind}>{reasonText(reason)}</li>
            ))}
          </ul>
        </section>
      )}
      {/* Written imperatively, so React never re-renders the text a screen reader has queued. */}
      <div ref={liveRef} className={styles.live} aria-live="polite" aria-atomic="true" />
    </>
  );
}
