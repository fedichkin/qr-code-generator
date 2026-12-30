/**
 * Keeps an element where it is on the screen while the page above it changes height (c3-redesign
 * ADR-0002): remembers its top edge now and returns a function that, called after the DOM update and
 * before the paint (`useLayoutEffect`), scrolls the page by the difference. When to do so is the
 * caller's decision. The browser's own scroll anchoring is off (global.css), so nothing is
 * compensated twice.
 */
export function holdScrollAnchor(element: Element): () => void {
  const before = element.getBoundingClientRect().top;
  return () => {
    if (!element.isConnected) return;
    const by = element.getBoundingClientRect().top - before;
    if (by !== 0) window.scrollBy({ top: by, behavior: 'instant' });
  };
}
