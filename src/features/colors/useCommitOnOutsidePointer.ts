import { useEffect, useRef, type RefObject } from 'react';

/**
 * Commits a typed hex draft on `pointerdown` outside its field (ADR-0002): `pointerdown` precedes
 * `click` on every platform, so the applied color reaches a download or reset/swap button before
 * that button acts — even in Safari, where a tap on a button may not blur the field.
 * Listens on `document` in the capture phase, and only while `active` (the field is dirty).
 */
export function useCommitOnOutsidePointer(
  ref: RefObject<HTMLElement | null>,
  active: boolean,
  onCommit: () => void,
): void {
  const latest = useRef(onCommit);
  useEffect(() => {
    latest.current = onCommit;
  });

  useEffect(() => {
    if (!active) return;
    const handler = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && ref.current?.contains(target)) return;
      latest.current();
    };
    document.addEventListener('pointerdown', handler, { capture: true });
    return () => document.removeEventListener('pointerdown', handler, { capture: true });
  }, [active, ref]);
}
