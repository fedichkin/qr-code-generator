import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { flushSync } from 'react-dom';

/**
 * Marks a button whose own `click` handler commits every draft first (Reset / Swap colors): a press
 * on it is left to that handler, so no explanation flashes before it acts (review F3). Put it on
 * the buttons themselves — a press on the space around them is an ordinary outside press.
 */
export const COMMITS_DRAFTS_ITSELF = 'data-commits-drafts-itself';

/**
 * Marks a part of the page that an applied color may push down, by bringing up the readability
 * warning above it (c3-redesign ADR-0002). A press on a control in it commits on `click`: on
 * `pointerdown` the control would leave from under the finger, and the browser would send the click
 * to whatever took its place (c3-redesign review F2). The control acts first: a render in the middle
 * of its click would reset a radio the browser has just checked, or remove the very node clicked. So
 * a control whose result depends on the typed color applies it itself, as the base of what it does
 * (`commitDrafts` in `ColorSettings`); the commit here then finds nothing left to do.
 */
export const COMMITS_DRAFTS_ON_CLICK = 'data-commits-drafts-on-click';

/** Only a press on these surely ends in a click: iOS Safari sends none for a tap on plain text. */
const CONTROL = 'a, button, input, label, select, textarea';

/**
 * Commits a typed hex draft on `pointerdown` outside its field (ADR-0002): `pointerdown` precedes
 * `click` on every platform, so the applied color reaches a download button before that button
 * acts — even in Safari, where a tap on a button may not blur the field.
 * Only while `active` (the field is dirty), it listens on `document` in the capture phase for
 * `pointerdown`, `pointerup`, `pointercancel`, `click`, `keydown` and `contextmenu`.
 *
 * A main-button press on a {@link COMMITS_DRAFTS_ITSELF} element defers the commit to that
 * element's `click`, and one on a control inside {@link COMMITS_DRAFTS_ON_CLICK} to the end of that
 * `click`; a press with another button is an ordinary outside press.
 * If the press ends any other way — released outside it, cancelled, a click elsewhere, a key press
 * outside the field, a context menu once focus has left the field (Ctrl+click on macOS) — no such
 * click comes, so the hook commits then (AC-02, AC-08). A key press inside the field, or a context
 * menu while focus is still in it (a long press), only drops the pending press: typing continues
 * (AC-04).
 *
 * Returns `isCommitPending`: true while such a press is pending — the field's `blur` in that
 * window must not commit either. It lasts until `click`, not `pointerup`: a tap moves focus only
 * after `pointerup`, with the compatibility `mousedown`, so the field blurs between the two.
 */
export function useCommitOnOutsidePointer(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onCommit: () => void,
): () => boolean {
  const latest = useRef(onCommit);
  const pressed = useRef<Element | null>(null);
  useEffect(() => {
    latest.current = onCommit;
  });

  useEffect(() => {
    if (!active) return;
    const inside = (element: Element, target: EventTarget | null) =>
      target instanceof Node && element.contains(target);
    let clicked = false;
    /** The pending press has ended and nobody else commits: do it now. */
    const missed = () => {
      if (pressed.current === null) return;
      pressed.current = null;
      latest.current();
    };
    const down = (event: PointerEvent) => {
      const target = event.target;
      pressed.current = null;
      if (ref.current && inside(ref.current, target)) return;
      const own = target instanceof Element ? target.closest(`[${COMMITS_DRAFTS_ITSELF}]`) : null;
      const moving =
        target instanceof Element && target.closest(`[${COMMITS_DRAFTS_ON_CLICK}]`)
          ? target.closest(CONTROL)
          : null;
      const waits = own ?? moving;
      // Only a main-button press may end in the element's own `click`; any other button does not.
      // A main-button press that opens the context menu (Ctrl+click on macOS) has no click either.
      if (waits && event.button === 0) {
        pressed.current = waits;
        return;
      }
      latest.current();
    };
    const up = (event: PointerEvent) => {
      if (pressed.current && !inside(pressed.current, event.target)) missed();
    };
    const click = (event: MouseEvent) => {
      const element = pressed.current;
      if (!element || !inside(element, event.target)) missed();
      else if (element.closest(`[${COMMITS_DRAFTS_ITSELF}]`)) pressed.current = null;
      else clicked = true;
    };
    /** The end of the same click, on `window`: the pressed control has acted. */
    const acted = () => {
      if (!clicked) return;
      clicked = false;
      // What the control changed is rendered first, so the draft is applied on top of it.
      flushSync(() => {});
      missed();
    };
    /** A key press inside the field is typing again: drop the press, commit nothing. */
    const key = (event: KeyboardEvent) => {
      if (ref.current && inside(ref.current, event.target)) pressed.current = null;
      else missed();
    };
    /** A context menu ends the press without a click: commit only if focus has left the field. */
    const menu = () => {
      if (ref.current && inside(ref.current, document.activeElement)) pressed.current = null;
      else missed();
    };
    const options = { capture: true };
    document.addEventListener('pointerdown', down, options);
    document.addEventListener('pointerup', up, options);
    document.addEventListener('pointercancel', missed, options);
    document.addEventListener('click', click, options);
    window.addEventListener('click', acted);
    document.addEventListener('keydown', key, options);
    document.addEventListener('contextmenu', menu, options);
    return () => {
      document.removeEventListener('pointerdown', down, options);
      document.removeEventListener('pointerup', up, options);
      document.removeEventListener('pointercancel', missed, options);
      document.removeEventListener('click', click, options);
      window.removeEventListener('click', acted);
      document.removeEventListener('keydown', key, options);
      document.removeEventListener('contextmenu', menu, options);
      pressed.current = null;
    };
  }, [active, ref]);

  return useCallback(() => pressed.current !== null, []);
}
