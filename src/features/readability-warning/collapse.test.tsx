import { act, render } from '@testing-library/react';
import { useRef } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCollapseWarningWhileVisible } from './index';

describe('useCollapseWarningWhileVisible (ADR-0002: collapsed while the download actions are on screen)', () => {
  type Callback = (entries: { isIntersecting: boolean }[]) => void;
  const observers: { callback: Callback; targets: Set<Element>; disconnected: boolean }[] = [];

  class FakeIntersectionObserver {
    private readonly record: (typeof observers)[number];
    constructor(callback: Callback) {
      this.record = { callback, targets: new Set(), disconnected: false };
      observers.push(this.record);
    }
    observe(target: Element) {
      this.record.targets.add(target);
    }
    unobserve(target: Element) {
      this.record.targets.delete(target);
    }
    disconnect() {
      this.record.disconnected = true;
      this.record.targets.clear();
    }
  }

  function Actions() {
    const ref = useRef<HTMLDivElement>(null);
    useCollapseWarningWhileVisible(ref);
    return <div ref={ref}>actions</div>;
  }

  const collapsed = () => document.documentElement.hasAttribute('data-warning-collapsed');
  const intersect = (isIntersecting: boolean) => {
    for (const o of observers) {
      if (!o.disconnected && o.targets.size > 0) act(() => o.callback([{ isIntersecting }]));
    }
  };

  beforeEach(() => {
    observers.length = 0;
    vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
    document.documentElement.removeAttribute('data-warning-collapsed');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('observes the element it is given', () => {
    const view = render(<Actions />);
    expect(observers).toHaveLength(1);
    expect([...observers[0]!.targets]).toEqual([view.getByText('actions')]);
  });

  it('marks the page collapsed while the element is on screen, and not otherwise', () => {
    render(<Actions />);
    expect(collapsed()).toBe(false);
    intersect(true);
    expect(collapsed()).toBe(true);
    intersect(false);
    expect(collapsed()).toBe(false);
  });

  it('clears the mark and stops observing on unmount', () => {
    const view = render(<Actions />);
    intersect(true);
    view.unmount();
    expect(collapsed()).toBe(false);
    expect(observers.every((o) => o.disconnected)).toBe(true);
  });

  it('writes no style attribute (CSP)', () => {
    render(<Actions />);
    intersect(true);
    expect(document.documentElement.hasAttribute('style')).toBe(false);
  });
});
