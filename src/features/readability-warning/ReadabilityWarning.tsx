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
  // Written through the CSSOM, never as a style attribute, so the CSP stays strict.
  useEffect(() => {
    const root = document.documentElement.style;
    const setHeight = (px: number) => root.setProperty('--warning-height', `${px}px`);
    const banner = bannerRef.current;
    if (!hasBanner || !banner || typeof ResizeObserver === 'undefined') {
      setHeight(0);
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      setHeight(entry?.borderBoxSize?.[0]?.blockSize ?? banner.getBoundingClientRect().height);
    });
    observer.observe(banner);
    return () => {
      observer.disconnect();
      setHeight(0);
    };
  }, [hasBanner]);

  return (
    <>
      {hasBanner && (
        <section ref={bannerRef} className={styles.banner} aria-labelledby={headingId}>
          <h2 id={headingId} className={styles.title}>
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
