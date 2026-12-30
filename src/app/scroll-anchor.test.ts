import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { holdScrollAnchor } from './scroll-anchor';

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
