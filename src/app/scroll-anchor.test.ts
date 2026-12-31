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
  const scrollTo = vi.fn();

  beforeEach(() => {
    scrollTo.mockClear();
    vi.stubGlobal('scrollTo', scrollTo);
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(1000);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    document.body.replaceChildren();
  });

  it.each([
    ['down by what appeared above it', 300, 372.5, 1072.5],
    ['up by what went away above it', 300, 120, 820],
  ])('scrolls the page %s, at once', (_name, before, after, to) => {
    const { element, moveTo } = anchorAt(before);
    const restore = holdScrollAnchor(element);
    moveTo(after);
    restore();
    expect(scrollTo.mock.calls).toEqual([[{ top: to, behavior: 'instant' }]]);
  });

  it('does not scroll when the element has not moved', () => {
    const { element } = anchorAt(300);
    holdScrollAnchor(element)();
    expect(scrollTo).not.toHaveBeenCalled();
  });

  it('does nothing when the element has left the page', () => {
    const { element, moveTo } = anchorAt(300);
    const restore = holdScrollAnchor(element);
    element.remove();
    moveTo(0);
    expect(restore).not.toThrow();
    expect(scrollTo).not.toHaveBeenCalled();
  });
});

describe('the room at the end of a page too short to hold the element (AC-03)', () => {
  const room = () => document.documentElement.style.getPropertyValue('--scroll-anchor-room');
  /** A page 1000px high on a screen of 600px, scrolled to 400px: its very end. */
  let scrolled = 400;
  let pageHeight = 1000;
  /** As in a browser: the page cannot be scrolled past its end, however it got shorter. */
  const end = () => pageHeight + (parseFloat(room()) || 0) - 600;

  beforeEach(() => {
    scrolled = 400;
    pageHeight = 1000;
    vi.stubGlobal('scrollTo', ({ top }: ScrollToOptions) => (scrolled = Math.min(top!, end())));
    vi.stubGlobal(
      'scrollBy',
      ({ top }: ScrollToOptions) => (scrolled = Math.min(Math.min(scrolled, end()) + top!, end())),
    );
    vi.spyOn(window, 'scrollY', 'get').mockImplementation(
      () => (scrolled = Math.min(scrolled, end())),
    );
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600);
    vi.stubGlobal('innerHeight', 600);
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

  it('fits the whole screen of a phone whose address bar has gone (review H4)', () => {
    vi.stubGlobal('innerHeight', 656);
    const { element, moveTo } = anchorAt(100);
    const restore = holdScrollAnchor(element);
    moveTo(350);
    restore();
    expect(room()).toBe('306px');
  });

  it('is given back without moving the page less or more than the element moved', () => {
    document.documentElement.style.setProperty('--scroll-anchor-room', '500px');
    scrolled = 900;
    const { element, moveTo } = anchorAt(300);
    const restore = holdScrollAnchor(element);
    moveTo(100);
    restore();
    expect(scrolled).toBe(700);
    expect(room()).toBe('300px');
  });

  it('goes when the page is long enough again, though the element has not moved', () => {
    document.documentElement.style.setProperty('--scroll-anchor-room', '500px');
    scrolled = 700;
    const { element } = anchorAt(100);
    const restore = holdScrollAnchor(element);
    pageHeight = 1500;
    restore();
    expect(room()).toBe('0px');
    expect(scrolled).toBe(700);
  });

  it('is not needed on a screen higher than the page (review I6)', () => {
    pageHeight = 500;
    scrolled = 0;
    vi.spyOn(window, 'scrollY', 'get').mockReturnValue(0);
    const { element } = anchorAt(100);
    holdScrollAnchor(element)();
    expect(parseFloat(room()) || 0).toBe(0);
  });

  it('never grows back on the way down', () => {
    scrolled = 500;
    trimScrollRoom();
    expect(room()).toBe('');
  });
});
