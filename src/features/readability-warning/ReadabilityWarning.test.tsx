import { act, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReadabilityReason } from '@/core/readability';
import { ReadabilityWarning } from './index';

const TITLE = 'Some scanners may not read this code';

const TEXTS: readonly [ReadabilityReason, string][] = [
  [
    { kind: 'module-contrast', side: 'darker' },
    'Modules and background are close in brightness. Darken the modules, lighten the background or reset colors.',
  ],
  [
    { kind: 'module-contrast', side: 'lighter' },
    'Modules and background are close in brightness. Lighten the modules, darken the background or reset colors.',
  ],
  [
    { kind: 'inversion' },
    "Light modules on a dark background aren't read by every scanner. Swap colors or make the modules darker.",
  ],
  [
    { kind: 'pupil-contrast', side: 'darker' },
    'Pupils and background are close in brightness. Darken the pupils or choose Same as module color.',
  ],
  [
    { kind: 'pupil-contrast', side: 'lighter' },
    'Pupils and background are close in brightness. Lighten the pupils or choose Same as module color.',
  ],
  [
    { kind: 'mixed-polarity', pupilSide: 'lighter' },
    'Pupils are lighter than the background, but modules are darker. Make both darker or both lighter.',
  ],
  [
    { kind: 'mixed-polarity', pupilSide: 'darker' },
    'Pupils are darker than the background, but modules are lighter. Make both darker or both lighter.',
  ],
];

const banner = () => screen.queryByRole('region', { name: TITLE });

describe('ReadabilityWarning — visible banner', () => {
  it('renders no banner without reasons', () => {
    render(<ReadabilityWarning reasons={[]} settledReasons={[]} />);
    expect(banner()).toBeNull();
  });

  it('is a region named by its h2', () => {
    render(<ReadabilityWarning reasons={[{ kind: 'inversion' }]} settledReasons={[]} />);
    const region = banner();
    expect(region).not.toBeNull();
    expect(within(region!).getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument();
  });

  it.each(TEXTS)('%o → its exact text', (reason, text) => {
    render(<ReadabilityWarning reasons={[reason]} settledReasons={[]} />);
    const items = within(banner()!).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([text]);
  });

  it('lists four reasons in the order received', () => {
    const reasons: ReadabilityReason[] = [
      { kind: 'module-contrast', side: 'lighter' },
      { kind: 'inversion' },
      { kind: 'pupil-contrast', side: 'darker' },
      { kind: 'mixed-polarity', pupilSide: 'darker' },
    ];
    render(<ReadabilityWarning reasons={reasons} settledReasons={[]} />);
    const list = within(banner()!).getByRole('list');
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(
      reasons.map(
        (reason) => TEXTS.find(([r]) => JSON.stringify(r) === JSON.stringify(reason))![1],
      ),
    );
  });

  it('has no live region, focus stop or button, and does not move focus', () => {
    const before = document.activeElement;
    render(
      <ReadabilityWarning
        reasons={[{ kind: 'module-contrast', side: 'darker' }, { kind: 'inversion' }]}
        settledReasons={[]}
      />,
    );
    const region = banner()!;
    for (const element of [region, ...region.querySelectorAll('*')]) {
      expect(element).not.toHaveAttribute('aria-live');
      expect(element).not.toHaveAttribute('role', 'status');
      expect(element).not.toHaveAttribute('tabindex');
    }
    expect(within(region).queryByRole('button')).toBeNull();
    expect(within(region).queryByRole('link')).toBeNull();
    expect(document.activeElement).toBe(before);
  });

  it('shows only the closed set of texts — no numbers or hex codes', () => {
    render(<ReadabilityWarning reasons={TEXTS.map(([reason]) => reason)} settledReasons={[]} />);
    expect(banner()!.textContent).not.toMatch(/#[0-9a-f]{3,6}|\d/i);
  });
});

describe('ReadabilityWarning — announcements (screens.md «Оголошення», AC-09, AC-12)', () => {
  const INVERSION: ReadabilityReason = { kind: 'inversion' };
  const PUPIL_LIGHTER: ReadabilityReason = { kind: 'pupil-contrast', side: 'lighter' };
  const MODULE_DARKER: ReadabilityReason = { kind: 'module-contrast', side: 'darker' };
  const MODULE_LIGHTER: ReadabilityReason = { kind: 'module-contrast', side: 'lighter' };
  const text = (reason: ReadabilityReason) =>
    TEXTS.find(([r]) => JSON.stringify(r) === JSON.stringify(reason))![1];
  const full = (...reasons: ReadabilityReason[]) => `${TITLE}. ${reasons.map(text).join(' ')}`;

  /** Renders and records every text written into the hidden live region. */
  function setup(
    reasons: readonly ReadabilityReason[],
    settledReasons: readonly ReadabilityReason[],
  ) {
    const view = render(<ReadabilityWarning reasons={reasons} settledReasons={settledReasons} />);
    const live = view.container.querySelector<HTMLElement>('[aria-live]');
    if (!live) throw new Error('no live region');
    const writes: string[] = [];
    if (live.textContent) writes.push(live.textContent);
    const observer = new MutationObserver(() => writes.push(live.textContent ?? ''));
    observer.observe(live, { childList: true, characterData: true, subtree: true });
    const update = async (
      next: readonly ReadabilityReason[],
      nextSettled: readonly ReadabilityReason[],
    ) => {
      view.rerender(<ReadabilityWarning reasons={next} settledReasons={nextSettled} />);
      await act(async () => {}); // flush MutationObserver records
    };
    return { live, writes, update };
  }

  it('has an empty polite, atomic live region from the first render, outside the banner', () => {
    const { live } = setup([], []);
    expect(live).toHaveAttribute('aria-live', 'polite');
    expect(live).toHaveAttribute('aria-atomic', 'true');
    expect(live).toBeEmptyDOMElement();
    expect(screen.queryByRole('region', { name: TITLE })).toBeNull();
  });

  it('follows the announcement table, rows 1–10', async () => {
    // 1. Page opens, black on white.
    const { writes, update, live } = setup([], []);
    expect(writes).toEqual([]);

    // 2. Dragging the modules light → dark → light (interim): the banner follows, nothing is said.
    await update([MODULE_DARKER], []);
    expect(screen.getByRole('region', { name: TITLE })).toBeInTheDocument();
    await update([], []);
    await update([MODULE_DARKER], []);
    expect(writes).toEqual([]);

    // 3. `change` at the end of the drag on a dark color: no reasons, the set equals the last one.
    await update([], []);
    expect(writes).toEqual([]);

    // 4. Swap colors.
    await update([INVERSION], [INVERSION]);
    expect(writes).toEqual([full(INVERSION)]);

    // 5. Content change → demo → stale → current: same props, a new array each time.
    await update([INVERSION], [{ kind: 'inversion' }]);
    await update([{ kind: 'inversion' }], [{ kind: 'inversion' }]);
    // 6. A background swatch with the same set.
    await update([INVERSION], [INVERSION]);
    expect(writes).toHaveLength(1);

    // 7. Own pupil #7a1f2b.
    await update([INVERSION, PUPIL_LIGHTER], [INVERSION, PUPIL_LIGHTER]);
    expect(writes).toEqual([full(INVERSION), full(INVERSION, PUPIL_LIGHTER)]);

    // 8. Restored from bfcache (reset keeps the settled style).
    await update([INVERSION, PUPIL_LIGHTER], [INVERSION, PUPIL_LIGHTER]);
    expect(writes).toHaveLength(2);

    // 9. Reset colors.
    await update([], []);
    expect(writes.at(-1)).toBe('No readability risks now.');
    expect(writes).toHaveLength(3);

    // 10. Dragging the background across the threshold several times, then `change`.
    await update([MODULE_DARKER], []);
    await update([], []);
    await update([MODULE_DARKER], []);
    expect(writes).toHaveLength(3);
    await update([MODULE_DARKER], [MODULE_DARKER]);
    expect(writes.slice(3)).toEqual([full(MODULE_DARKER)]);
    expect(live).toHaveTextContent(full(MODULE_DARKER));
  });

  it('announces a change of side for the same kind', async () => {
    const { writes, update } = setup([MODULE_DARKER], [MODULE_DARKER]);
    await update([MODULE_LIGHTER], [MODULE_LIGHTER]);
    expect(writes).toEqual([full(MODULE_DARKER), full(MODULE_LIGHTER)]);
  });

  it('announces non-empty settled reasons on the first render (the last announced set starts empty)', () => {
    const { writes } = setup([INVERSION], [INVERSION]);
    expect(writes).toEqual([full(INVERSION)]);
  });
});

describe('ReadabilityWarning — --warning-height (screens.md SCR-01, focus · keyboard)', () => {
  type Callback = (entries: { borderBoxSize: { blockSize: number }[] }[]) => void;
  const observers: { callback: Callback; targets: Set<Element>; disconnected: boolean }[] = [];

  class FakeResizeObserver {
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

  const height = () => document.documentElement.style.getPropertyValue('--warning-height');
  const resize = (blockSize: number) => {
    for (const o of observers) {
      if (!o.disconnected && o.targets.size > 0) {
        act(() => o.callback([{ borderBoxSize: [{ blockSize }] }]));
      }
    }
  };

  beforeEach(() => {
    observers.length = 0;
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    document.documentElement.style.removeProperty('--warning-height');
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is 0px without a banner', () => {
    render(<ReadabilityWarning reasons={[]} settledReasons={[]} />);
    expect(height()).toBe('0px');
  });

  it('follows the banner height, and goes back to 0px when the banner goes', () => {
    const view = render(
      <ReadabilityWarning reasons={[{ kind: 'inversion' }]} settledReasons={[]} />,
    );
    resize(118);
    expect(height()).toBe('118px');
    resize(189);
    expect(height()).toBe('189px');

    view.rerender(<ReadabilityWarning reasons={[]} settledReasons={[]} />);
    expect(height()).toBe('0px');
    expect(observers.every((o) => o.targets.size === 0)).toBe(true);
  });

  it('stops observing and resets the height on unmount', () => {
    const view = render(
      <ReadabilityWarning reasons={[{ kind: 'inversion' }]} settledReasons={[]} />,
    );
    resize(118);
    view.unmount();
    expect(height()).toBe('0px');
    expect(observers.every((o) => o.disconnected || o.targets.size === 0)).toBe(true);
  });

  it('writes no style attribute into the markup (CSP)', () => {
    const view = render(
      <ReadabilityWarning reasons={[{ kind: 'inversion' }]} settledReasons={[]} />,
    );
    resize(118);
    expect(view.container.querySelector('[style]')).toBeNull();
  });
});

describe('ReadabilityWarning — --warning-collapsed-height (screens.md SCR-01, focus · keyboard, phone)', () => {
  type Callback = (entries: { borderBoxSize: { blockSize: number }[] }[]) => void;
  const observers: { callback: Callback; targets: Set<Element>; disconnected: boolean }[] = [];

  class FakeResizeObserver {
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

  const collapsed = () =>
    document.documentElement.style.getPropertyValue('--warning-collapsed-height');
  /** Resizes only the observer watching `target`: the banner and its title change apart. */
  const resize = (target: Element, blockSize: number) => {
    for (const o of observers) {
      if (!o.disconnected && o.targets.has(target)) {
        act(() => o.callback([{ borderBoxSize: [{ blockSize }] }]));
      }
    }
  };
  const realGetComputedStyle = window.getComputedStyle.bind(window);

  beforeEach(() => {
    observers.length = 0;
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    // jsdom applies no CSS-module rules: the banner's box is given here, as the browser computes it.
    vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
      const style = realGetComputedStyle(element, pseudo);
      if (element.tagName !== 'SECTION') return style;
      const box: Record<string, string> = {
        paddingTop: '12px',
        paddingBottom: '12px',
        borderTopWidth: '1px',
        borderBottomWidth: '1px',
      };
      return new Proxy(style, {
        get: (target, key: string) => box[key] ?? Reflect.get(target, key),
      });
    });
    document.documentElement.style.removeProperty('--warning-collapsed-height');
    document.documentElement.style.removeProperty('--warning-title-height');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('is 0px without a banner', () => {
    render(<ReadabilityWarning reasons={[]} settledReasons={[]} />);
    expect(collapsed()).toBe('0px');
  });

  it("is the title's height plus the banner's padding and border, whatever the full banner's height", () => {
    const view = render(
      <ReadabilityWarning reasons={[{ kind: 'inversion' }]} settledReasons={[]} />,
    );
    const banner = view.container.querySelector('section')!;
    const title = within(banner).getByRole('heading');
    resize(banner, 331);
    resize(title, 24);
    expect(collapsed()).toBe('50px');
    resize(title, 48);
    expect(collapsed()).toBe('74px');
    expect(document.documentElement.style.getPropertyValue('--warning-title-height')).toBe('');
  });

  it('goes back to 0px when the banner goes, and on unmount', () => {
    const view = render(
      <ReadabilityWarning reasons={[{ kind: 'inversion' }]} settledReasons={[]} />,
    );
    resize(within(view.container.querySelector('section')!).getByRole('heading'), 24);
    view.rerender(<ReadabilityWarning reasons={[]} settledReasons={[]} />);
    expect(collapsed()).toBe('0px');
    view.rerender(<ReadabilityWarning reasons={[{ kind: 'inversion' }]} settledReasons={[]} />);
    resize(within(view.container.querySelector('section')!).getByRole('heading'), 24);
    view.unmount();
    expect(collapsed()).toBe('0px');
    expect(observers.every((o) => o.disconnected || o.targets.size === 0)).toBe(true);
  });
});
