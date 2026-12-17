import { useEffect, type RefObject } from 'react';

/**
 * Marks a page region in which keyboard focus (`:focus-visible`) collapses the banner to its title
 * on a phone (ADR-0002): spread onto the region's element. The collapse itself is this feature's
 * CSS; the page only says where.
 */
export const COLLAPSES_WARNING = { 'data-collapses-warning': '' } as const;

/** Set on `html` while the element given to useCollapseWarningWhileVisible is on screen. */
const COLLAPSED = 'data-warning-collapsed';

/**
 * Collapses the banner to its title on a phone while `ref`'s element — the download actions — is on
 * screen (ADR-0002, review R4-3): with four reasons and larger text the full banner reaches past the
 * bottom of a 360×640 screen and would cover the actions at every scroll position. An attribute,
 * never a style attribute, so the CSP stays strict; the CSS keeps the collapse below 48rem.
 */
export function useCollapseWarningWhileVisible(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const element = ref.current;
    const root = document.documentElement;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => {
      root.toggleAttribute(COLLAPSED, entry?.isIntersecting ?? false);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      root.removeAttribute(COLLAPSED);
    };
  }, [ref]);
}
