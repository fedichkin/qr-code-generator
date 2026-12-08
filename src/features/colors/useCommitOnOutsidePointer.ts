import { useCallback, useEffect, useRef, type RefObject } from 'react';

/**
 * Marks a button whose own `click` handler commits every draft first (Reset / Swap colors): a press
 * on it is left to that handler, so no explanation flashes before it acts (review F3). Put it on
 * the buttons themselves — a press on the space around them is an ordinary outside press.
 */
export const COMMITS_DRAFTS_ITSELF = 'data-commits-drafts-itself';

/**
 * Commits a typed hex draft on `pointerdown` outside its field (ADR-0002): `pointerdown` precedes
 * `click` on every platform, so the applied color reaches a download button before that button
 * acts — even in Safari, where a tap on a button may not blur the field.
 * Only while `active` (the field is dirty), it listens on `document` in the capture phase for
 * `pointerdown`, `pointerup`, `pointercancel`, `click`, `keydown` and `contextmenu`.
 *
 * A main-button press on a {@link COMMITS_DRAFTS_ITSELF} element defers the commit to that
 * element's `click`; a press with another button is an ordinary outside press.
 * If the press ends any other way — released outside it, cancelled, a click elsewhere, a key press
 * outside the field, a context menu once focus has left the field (Ctrl+click on macOS) — no such
 * click comes, so the hook commits then (AC-02, AC-08). A key press inside the field, or a context
 * menu while focus is still in it (a long press), only drops the pending press: typing continues
 * (AC-04).
 *
 * Returns `isOwnCommitPressed`: true while such a press is pending — the field's `blur` in that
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
    /** The pending press ended without its own click: commit now. */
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
      // Only a main-button press may end in the element's own `click`; any other button does not.
      // A main-button press that opens the context menu (Ctrl+click on macOS) has no click either.
      if (own && event.button === 0) {
        pressed.current = own;
        return;
      }
      latest.current();
    };
    const up = (event: PointerEvent) => {
      if (pressed.current && !inside(pressed.current, event.target)) missed();
    };
    const click = (event: MouseEvent) => {
      if (pressed.current && inside(pressed.current, event.target)) pressed.current = null;
      else missed();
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
    document.addEventListener('keydown', key, options);
    document.addEventListener('contextmenu', menu, options);
    return () => {
      document.removeEventListener('pointerdown', down, options);
      document.removeEventListener('pointerup', up, options);
      document.removeEventListener('pointercancel', missed, options);
      document.removeEventListener('click', click, options);
      document.removeEventListener('keydown', key, options);
      document.removeEventListener('contextmenu', menu, options);
      pressed.current = null;
    };
  }, [active, ref]);

  return useCallback(() => pressed.current !== null, []);
}
