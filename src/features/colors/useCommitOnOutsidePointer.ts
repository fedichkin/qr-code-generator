import { useCallback, useEffect, useRef, type RefObject } from 'react';

/**
 * Marks an element whose own handler commits every draft first (Reset / Swap colors): a press
 * inside it is left to that handler, so no explanation flashes before its `click` (review F3).
 */
export const COMMITS_DRAFTS_ITSELF = 'data-commits-drafts-itself';

/**
 * Commits a typed hex draft on `pointerdown` outside its field (ADR-0002): `pointerdown` precedes
 * `click` on every platform, so the applied color reaches a download or reset/swap button before
 * that button acts — even in Safari, where a tap on a button may not blur the field.
 * Listens on `document` in the capture phase, and only while `active` (the field is dirty).
 *
 * Returns `isOwnCommitPressed`: true from a `pointerdown` inside a {@link COMMITS_DRAFTS_ITSELF}
 * element until its `click` (or `pointercancel`) — the field's `blur` in that window must not commit
 * either. Not until `pointerup`: a tap moves focus only after `pointerup`, with the compatibility
 * `mousedown`, so the field blurs between `pointerup` and `click` (ADR-0002).
 */
export function useCommitOnOutsidePointer(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onCommit: () => void,
): () => boolean {
  const latest = useRef(onCommit);
  const ownCommitPressed = useRef(false);
  useEffect(() => {
    latest.current = onCommit;
  });

  useEffect(() => {
    if (!active) return;
    const down = (event: PointerEvent) => {
      const target = event.target;
      ownCommitPressed.current = false;
      if (target instanceof Node && ref.current?.contains(target)) return;
      if (target instanceof Element && target.closest(`[${COMMITS_DRAFTS_ITSELF}]`)) {
        ownCommitPressed.current = true;
        return;
      }
      latest.current();
    };
    const release = () => {
      ownCommitPressed.current = false;
    };
    const options = { capture: true };
    document.addEventListener('pointerdown', down, options);
    document.addEventListener('click', release, options);
    document.addEventListener('pointercancel', release, options);
    return () => {
      document.removeEventListener('pointerdown', down, options);
      document.removeEventListener('click', release, options);
      document.removeEventListener('pointercancel', release, options);
      ownCommitPressed.current = false;
    };
  }, [active, ref]);

  return useCallback(() => ownCommitPressed.current, []);
}
