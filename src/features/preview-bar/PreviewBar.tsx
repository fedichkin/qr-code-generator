import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
  type RefObject,
} from 'react';
import styles from './PreviewBar.module.css';

/** What a visitor tapped to get back to the preview card. */
export type PreviewBarPart = 'thumbnail' | 'warning';

export interface PreviewBarProps {
  /** The preview square of the card: the bar shows once it has left the screen over the top. */
  readonly target: RefObject<Element | null>;
  /** The three slots come from other features through App (c3-redesign ADR-0005). */
  readonly thumbnail: ReactNode;
  readonly action: ReactNode;
  /** `null` when there is no risk. */
  readonly warning: ReactNode;
  readonly onShowPreview: (tapped: PreviewBarPart) => void;
}

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]';

/**
 * The screen grown far down, so a square below it counts as visible too. Then "not visible" only
 * ever means "left over the top", and a jump from below the screen to above it is not missed.
 */
const SCREEN_AND_BELOW = '0px 0px 1000000px 0px';

/** A press that has ended sends its click by now, if it sends one: a tap may do so a little later. */
const CLICK_COMES_WITHIN_MS = 400;

/**
 * The phone's preview bar (c3-redesign ADR-0001): a fixed overlay with a live thumbnail, the PNG
 * action and the first readability risk. For touch only — everything in it is in the card as well,
 * so it is hidden from screen readers, stays out of the Tab order and announces nothing (AC-13).
 * Its CSS hides it from 48rem up, while a text field has focus and until the press that takes that
 * focus away has ended.
 */
export function PreviewBar({ target, thumbnail, action, warning, onShowPreview }: PreviewBarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const warningRef = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const hasWarning = warning !== null;

  useEffect(() => {
    const square = target.current;
    if (!square || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1);
        if (!entry) return;
        const top = entry.rootBounds?.top ?? 0;
        setShown(!entry.isIntersecting && entry.boundingClientRect.bottom <= top);
      },
      { rootMargin: SCREEN_AND_BELOW },
    );
    observer.observe(square);
    return () => observer.disconnect();
  }, [target]);

  // The slots do not know that they are in a bar without keyboard access, so the bar sees to it.
  useLayoutEffect(() => {
    for (const element of rootRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []) {
      element.tabIndex = -1;
    }
  });

  // A press outside a text field takes its focus on `mousedown`: a bar that came back at once would
  // get the rest of the press, and the control under the finger no click (AC-08). The attribute is
  // set and removed on the element itself, so the CSS follows within the same event.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const end = () => {
      clearTimeout(timer);
      root.removeAttribute('data-preview-bar-waits');
    };
    const down = () => {
      end();
      if (document.activeElement?.matches("input[type='text']")) {
        root.setAttribute('data-preview-bar-waits', '');
      }
    };
    const up = () => {
      clearTimeout(timer);
      timer = setTimeout(end, CLICK_COMES_WITHIN_MS);
    };
    const options = { capture: true };
    document.addEventListener('pointerdown', down, options);
    document.addEventListener('pointerup', up, options);
    document.addEventListener('pointercancel', end, options);
    document.addEventListener('click', end, options);
    return () => {
      end();
      document.removeEventListener('pointerdown', down, options);
      document.removeEventListener('pointerup', up, options);
      document.removeEventListener('pointercancel', end, options);
      document.removeEventListener('click', end, options);
    };
  }, []);

  // App keeps focused controls clear of the bar with scroll-padding-top. The warning's height is
  // measured while the bar is still hidden: the scroll to a focused control may be what shows it.
  // Written through the CSSOM, never as a style attribute, so the CSP stays strict.
  useEffect(() => {
    const root = document.documentElement.style;
    const setHeight = (px: number) => root.setProperty('--bar-warning-height', `${px}px`);
    const slot = warningRef.current;
    if (!hasWarning || !slot || typeof ResizeObserver === 'undefined') {
      setHeight(0);
      return;
    }
    const observer = new ResizeObserver(([entry]) => {
      setHeight(entry?.borderBoxSize?.[0]?.blockSize ?? slot.getBoundingClientRect().height);
    });
    observer.observe(slot);
    return () => {
      observer.disconnect();
      setHeight(0);
    };
  }, [hasWarning]);

  // A press must not move focus into an aria-hidden bar; the click still happens.
  const keepFocus = (event: MouseEvent) => event.preventDefault();

  return (
    <div
      ref={rootRef}
      className={styles.root}
      aria-hidden="true"
      data-preview-bar={shown ? 'shown' : 'hidden'}
      onMouseDown={keepFocus}
    >
      {shown && (
        <div className={styles.bar}>
          <button
            type="button"
            className={styles.thumbnail}
            onClick={() => onShowPreview('thumbnail')}
          >
            {thumbnail}
          </button>
          <div className={styles.content}>
            <p className={styles.title}>Your code</p>
            {action}
          </div>
        </div>
      )}
      {hasWarning && (
        <div ref={warningRef} className={styles.warning}>
          <button type="button" className={styles.risk} onClick={() => onShowPreview('warning')}>
            {warning}
          </button>
        </div>
      )}
    </div>
  );
}
