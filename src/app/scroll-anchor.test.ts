import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { holdScrollAnchor, trimScrollRoom } from './scroll-anchor';

/** jsdom has no layout: the element's top is set by hand. */
function anchorAt(top: number) {
  const element = document.createElement('button');
  document.body.append(element);
  let current = top;
  element.getBoundingClientRect = () => ({ top: current }) as DOMRect;
  return { element, moveTo: (next: number) => (current = next) };
}

describe('holdScrollAnchor (c3-redesign ADR-0002)', () => {
  const scrollBy = vi.fn();

  beforeEach(() => {
    scrollBy.mockClear();
    vi.stubGlobal('scrollBy', scrollBy);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.replaceChildren();
  });

  it.each([
    ['down by what appeared above it', 300, 372.5, 72.5],
    ['up by what went away above it', 300, 120, -180],
  ])('scrolls the page %s, at once', (_name, before, after, by) => {
    const { element, moveTo } = anchorAt(before);
    const restore = holdScrollAnchor(element);
    moveTo(after);
    restore();
    expect(scrollBy.mock.calls).toEqual([[{ top: by, behavior: 'instant' }]]);
  });

  it('does not scroll when the element has not moved', () => {
    const { element } = anchorAt(300);
    holdScrollAnchor(element)();
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('does nothing when the element has left the page', () => {
    const { element, moveTo } = anchorAt(300);
    const restore = holdScrollAnchor(element);
    element.remove();
    moveTo(0);
    expect(restore).not.toThrow();
    expect(scrollBy).not.toHaveBeenCalled();
  });
});

describe('the room at the end of a page too short to hold the element (AC-03)', () => {
  const room = () => document.documentElement.style.getPropertyValue('--scroll-anchor-room');
  /** A page 1000px high on a screen of 600px, scrolled to 400px: its very end. */
  let scrolled = 400;
  const pageHeight = 1000;

  beforeEach(() => {
    scrolled = 400;
    vi.stubGlobal('scrollBy', vi.fn());
    vi.spyOn(window, 'scrollY', 'get').mockImplementation(() => scrolled);
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600);
    const main = document.createElement('main');
    document.body.append(main);
    main.getBoundingClientRect = () =>
      ({ bottom: pageHeight + (parseFloat(room()) || 0) - scrolled }) as DOMRect;
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.replaceChildren();
    document.documentElement.style.removeProperty('--scroll-anchor-room');
  });

  it('is exactly what the scroll lacks, and goes as the visitor scrolls up', () => {
    const { element, moveTo } = anchorAt(100);
    const restore = holdScrollAnchor(element);
    moveTo(350);
    restore();
    expect(room()).toBe('250px');

    scrolled = 650;
    trimScrollRoom();
    expect(room()).toBe('250px');
    scrolled = 500;
    trimScrollRoom();
    expect(room()).toBe('100px');
    scrolled = 300;
    trimScrollRoom();
    expect(room()).toBe('0px');
  });

  it('never grows back on the way down', () => {
    scrolled = 500;
    trimScrollRoom();
    expect(room()).toBe('');
  });
});
