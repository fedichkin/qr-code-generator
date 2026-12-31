/** Room under the page, in px, that lets it stay scrolled as far as the held element needs. */
const ROOM = '--scroll-anchor-room';

const roomNow = () => parseFloat(document.documentElement.style.getPropertyValue(ROOM) || '0') || 0;

/**
 * The screen at its highest: on a phone whose address bar has slid away the page scrolls on a screen
 * higher than `clientHeight`, which `innerHeight` follows (review H4).
 */
const screenHeight = () => Math.max(document.documentElement.clientHeight, window.innerHeight);

/**
 * How much lower than its own end the page must reach to be scrolled to `y`. Its very top needs none,
 * even on a screen higher than the page: that would only be empty room once the screen gets lower.
 */
function roomFor(y: number): number {
  if (y <= 0) return 0;
  const page = document.querySelector('main');
  if (!page) return 0;
  const end = page.getBoundingClientRect().bottom + window.scrollY - roomNow();
  return Math.max(0, Math.ceil(y + screenHeight() - end));
}

/** Written through the CSSOM, never as a style attribute, so the CSP stays strict. */
function setRoom(px: number) {
  if (px !== roomNow()) document.documentElement.style.setProperty(ROOM, `${px}px`);
}

/**
 * Gives back the part of the room that is below the screen, so nothing visible changes: all of it
 * goes once the visitor has scrolled up to the page's own end. Call it whenever the page scrolls or
 * the screen changes its size.
 */
export function trimScrollRoom() {
  if (roomNow() > 0) setRoom(Math.min(roomNow(), roomFor(window.scrollY)));
}

/**
 * Keeps an element where it is on the screen while the page around it changes height (c3-redesign
 * ADR-0002): remembers its top edge now and returns a function that, called after the DOM update and
 * before the paint (`useLayoutEffect`), scrolls the page by the difference. When to do so is the
 * caller's decision. The browser's own scroll anchoring is off (global.css), so nothing is
 * compensated twice.
 *
 * A page that has become too short for that gets room at its end. Above its top there is none to
 * give: a header with more gone above it than was scrolled rises by the rest (AC-03).
 * The room is worked out anew each time, so a panel opened again takes back what its closing left.
 */
export function holdScrollAnchor(element: Element): () => void {
  const before = element.getBoundingClientRect().top;
  return () => {
    if (!element.isConnected) return;
    const by = element.getBoundingClientRect().top - before;
    // Taken before the room changes: on a page that gets shorter the browser moves the scroll itself.
    const to = window.scrollY + by;
    setRoom(roomFor(to));
    if (by !== 0) window.scrollTo({ top: to, behavior: 'instant' });
  };
}
