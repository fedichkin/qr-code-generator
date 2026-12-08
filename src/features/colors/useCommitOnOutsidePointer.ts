import { useCallback, useEffect, useRef, type RefObject } from 'react';

/**
 * Marks a button whose own `click` handler commits every draft first (Reset / Swap colors): a press
 * on it is left to that handler, so no explanation flashes before it acts (review F3). Put it on
 * the buttons themselves — a press on the space around them is an ordinary outside press.
 */
export const COMMITS_DRAFTS_ITSELF = 'data-commits-drafts-itself';

/**
 * Commits a typed hex draft on `pointerdown` outside its field (ADR-0002): `pointerdown` precedes
 * `click` on every platform, so the applied color reaches a download or reset/swap button before
 * that button acts — even in Safari, where a tap on a button may not blur the field.
 * Listens on `document` in the capture phase, and only while `active` (the field is dirty).
 *
 * A press on a {@link COMMITS_DRAFTS_ITSELF} element defers the commit to that element's `click`.
 * If the press ends any other way — released outside it, cancelled, a click elsewhere, a key press —
 * no such click comes, so the hook commits then (AC-02, AC-08).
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
      if (own) {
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
    const options = { capture: true };
    document.addEventListener('pointerdown', down, options);
    document.addEventListener('pointerup', up, options);
    document.addEventListener('pointercancel', missed, options);
    document.addEventListener('click', click, options);
    document.addEventListener('keydown', missed, options);
    return () => {
      document.removeEventListener('pointerdown', down, options);
      document.removeEventListener('pointerup', up, options);
      document.removeEventListener('pointercancel', missed, options);
      document.removeEventListener('click', click, options);
      document.removeEventListener('keydown', missed, options);
      pressed.current = null;
    };
  }, [active, ref]);

  return useCallback(() => pressed.current !== null, []);
}
