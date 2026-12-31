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

const CONTROL = 'a[href], button, input, select, textarea';
const FOCUSABLE = `${CONTROL}, [tabindex]`;

/**
 * The screen grown far down, so a square below it counts as visible too. Then "not visible" only
 * ever means "left over the top", and a jump from below the screen to above it is not missed.
 */
const SCREEN_AND_BELOW = '0px 0px 1000000px 0px';

/** A press that has ended sends its click by now, if it sends one: a tap may do so a little later. */
const CLICK_COMES_WITHIN_MS = 400;

/** Keeps the bar hidden, whatever else would show it (PreviewBar.module.css). */
const WAITS = 'data-preview-bar-waits';

const TEXT_FIELD = "input[type='text']";
const TYPED_IN = `${TEXT_FIELD}, textarea`;

/**
 * The control in use, if any: the one that has focus or, in Safari, where a tap gives a button or a
 * radio none, the one `touched` last (review I2) — also when the tap has left the focus in a text
 * field (review J1). Over a text field the CSS hides the bar itself.
 */
function controlInUse(touched: Element | null): Element | null {
  const element = document.activeElement;
  if (touched?.isConnected && touched !== element && element?.matches(TYPED_IN)) return touched;
  if (element?.matches(TEXT_FIELD)) return null;
  if (element?.matches(CONTROL)) return element;
  return touched?.isConnected ? touched : null;
}

/** The control a press at `target` acts on; a label stands for its own. */
function controlAt(target: EventTarget | null): Element | null {
  const element = target instanceof Element ? target.closest(`${CONTROL}, label`) : null;
  return element instanceof HTMLLabelElement ? element.control : element;
}

/** What is seen of a control: a radio lies in its label or beside it. */
const boxOf = (control: Element) =>
  ((control as HTMLInputElement).labels?.[0] ?? control).getBoundingClientRect();
const topOf = (control: Element) => boxOf(control).top;

/** How far down the bar reaches, seen or not, with the warning under it; 0 when there is none. */
const bottomOf = (root: HTMLElement) =>
  root.dataset.previewBar === 'shown'
    ? Math.max(0, ...[...root.children].map((part) => part.getBoundingClientRect().bottom))
    : 0;

/**
 * A warning that has just come up, or grown, under the bar may cover the control that brought it up
 * (AC-08): the page scrolls by just as much as brings the control clear, to where the browser puts
 * a control that gets focus. One that was scrolled off the screen before stays there, and so does
 * one the warning does not reach, however close: it may be a header just pressed (AC-03, review I1).
 * Nothing moves while the bar is not seen, as over a text field that has focus (review K1).
 *
 * Asks the square itself whether the bar is there: its observer may report a little later. Until
 * then the warning lies higher, so its end is worked out from the height the bar will have.
 */
function bringClear(
  root: HTMLElement,
  square: Element | null,
  control: Element | null,
  warningHeight: number,
) {
  if (!control || !square || square.getBoundingClientRect().bottom > 0) return;
  if (root.hasAttribute(WAITS) || getComputedStyle(root).display === 'none') return;
  if (document.activeElement?.matches(TEXT_FIELD)) return;
  const { top, bottom } = boxOf(control);
  const page = getComputedStyle(document.documentElement);
  const covered = parseFloat(page.getPropertyValue('--preview-bar-height')) + warningHeight;
  const clear = parseFloat(page.scrollPaddingTop) || 0;
  if (bottom > 0 && top < covered) window.scrollBy({ top: top - clear, behavior: 'instant' });
}

/**
 * The phone's preview bar (c3-redesign ADR-0001): a fixed overlay with a live thumbnail, the PNG
 * action and the first readability risk. For touch only — everything in it is in the card as well,
 * so it is hidden from screen readers, stays out of the Tab order and announces nothing (AC-13).
 * Its CSS hides it from 48rem up, while a text field has focus, until the press that takes that
 * focus away has ended, and then for as long as it would cover the control pressed last, unless that
 * is the very text field that lost the focus.
 */
export function PreviewBar({ target, thumbnail, action, warning, onShowPreview }: PreviewBarProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const warningRef = useRef<HTMLDivElement>(null);
  /**
   * The control of the last press on the page, unless the touch became a scroll, or focus has come to
   * another control since, or the visitor has gone on typing.
   */
  const touchedRef = useRef<Element | null>(null);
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
  // get the rest of the press, and the control under the finger no click (AC-08). Nor does it come
  // back over the control that is in use now: it waits until the visitor scrolls or moves the
  // focus (AC-05). The attribute is set and removed on the element itself, so the CSS follows
  // within the same event.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let frame = 0;
    /** The control in use that the bar would cover, and where it was: set once the press has ended. */
    let spared: { readonly control: Element; readonly top: number } | null = null;
    const waiting = () => root.hasAttribute(WAITS);
    const forget = () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      spared = null;
    };
    const end = () => {
      forget();
      root.removeAttribute(WAITS);
    };
    const down = (event: PointerEvent) => {
      touchedRef.current = root.contains(event.target as Node) ? null : controlAt(event.target);
      const again = waiting();
      forget();
      if (again || document.activeElement?.matches(TEXT_FIELD)) root.setAttribute(WAITS, '');
    };
    /** Keeps the bar away for as long as it would cover `control`, on the screen as it is now. */
    const spare = (control: Element | null) => {
      const box = control && boxOf(control);
      if (!box || box.bottom <= 0 || box.top >= bottomOf(root)) return end();
      root.setAttribute(WAITS, '');
      spared = { control, top: box.top };
    };
    /** The press is over; what it changed on the page is looked at once it has been rendered. */
    const settle = () => {
      if (!waiting()) return;
      forget();
      if (!controlInUse(touchedRef.current)) return end();
      frame = requestAnimationFrame(() => spare(controlInUse(touchedRef.current)));
    };
    const up = () => {
      clearTimeout(timer);
      timer = setTimeout(settle, CLICK_COMES_WITHIN_MS);
    };
    // The page also scrolls by itself, to keep the pressed control in its place: that is no reason.
    const scrolled = () => {
      if (spared && Math.abs(topOf(spared.control) - spared.top) > 1) end();
    };
    const cancelled = () => {
      touchedRef.current = null;
      end();
    };
    // A text field that lost its focus only after the tap says nothing about the tapped control. But
    // it brings the bar back, maybe with a warning that came up meanwhile: not over that control.
    const focusLeft = ({ target: left }: FocusEvent) => {
      if (spared?.control === left) end();
      if (waiting() || touchedRef.current === left) return;
      if (left instanceof Element && left.matches(TEXT_FIELD)) spare(touchedRef.current);
    };
    const focusCame = (event: FocusEvent) => {
      if (touchedRef.current !== event.target) touchedRef.current = null;
      if (spared) end();
    };
    const typed = (event: KeyboardEvent) => {
      const field = event.target;
      if (field instanceof Element && field.matches(TYPED_IN) && touchedRef.current !== field) {
        touchedRef.current = null;
      }
    };
    const options = { capture: true };
    document.addEventListener('pointerdown', down, options);
    document.addEventListener('pointerup', up, options);
    document.addEventListener('pointercancel', cancelled, options);
    document.addEventListener('keydown', typed, options);
    // A context menu takes the click of its press, and a key may come after a press with no end.
    for (const type of ['click', 'contextmenu', 'keydown']) {
      document.addEventListener(type, settle, options);
    }
    // Focus that no control had before leaves none: only its arrival tells.
    document.addEventListener('focusout', focusLeft, options);
    document.addEventListener('focusin', focusCame, options);
    window.addEventListener('scroll', scrolled, { passive: true });
    return () => {
      end();
      document.removeEventListener('pointerdown', down, options);
      document.removeEventListener('pointerup', up, options);
      document.removeEventListener('pointercancel', cancelled, options);
      document.removeEventListener('keydown', typed, options);
      for (const type of ['click', 'contextmenu', 'keydown']) {
        document.removeEventListener(type, settle, options);
      }
      document.removeEventListener('focusout', focusLeft, options);
      document.removeEventListener('focusin', focusCame, options);
      window.removeEventListener('scroll', scrolled);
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
      const height = entry?.borderBoxSize?.[0]?.blockSize ?? slot.getBoundingClientRect().height;
      setHeight(height);
      if (rootRef.current) {
        const control = controlInUse(touchedRef.current);
        bringClear(rootRef.current, target.current, control, height);
      }
    });
    observer.observe(slot);
    return () => {
      observer.disconnect();
      setHeight(0);
    };
  }, [hasWarning, target]);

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
