import { act, fireEvent, render } from '@testing-library/react';
import { useRef, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PreviewBar } from './index';

/* c3-redesign ADR-0001, ADR-0005: the shell of the phone's preview bar, on stand-in slots. */

type Entry = Pick<IntersectionObserverEntry, 'isIntersecting'> & {
  boundingClientRect: { bottom: number };
  rootBounds: { top: number } | null;
};

const intersections: { callback: (entries: Entry[]) => void; target: Element | null }[] = [];
const resizes: { callback: ResizeObserverCallback; target: Element | null }[] = [];

class FakeIntersectionObserver {
  private readonly record: (typeof intersections)[number];
  constructor(callback: (entries: Entry[]) => void) {
    this.record = { callback, target: null };
    intersections.push(this.record);
  }
  observe(target: Element) {
    this.record.target = target;
  }
  disconnect() {
    this.record.target = null;
  }
}

class FakeResizeObserver {
  private readonly record: (typeof resizes)[number];
  constructor(callback: ResizeObserverCallback) {
    this.record = { callback, target: null };
    resizes.push(this.record);
  }
  observe(target: Element) {
    this.record.target = target;
  }
  disconnect() {
    this.record.target = null;
  }
}

const watched = () => intersections.find((o) => o.target !== null);

function square(isIntersecting: boolean, bottom: number) {
  act(() =>
    watched()!.callback([
      { isIntersecting, boundingClientRect: { bottom }, rootBounds: { top: 0 } },
    ]),
  );
}
const scrolledPast = () => square(false, -1);

function warningIs(height: number) {
  const o = resizes.find((r) => r.target !== null)!;
  act(() =>
    o.callback(
      [{ borderBoxSize: [{ blockSize: height, inlineSize: 0 }] } as unknown as ResizeObserverEntry],
      {} as ResizeObserver,
    ),
  );
}

const barWarningHeight = () =>
  document.documentElement.style.getPropertyValue('--bar-warning-height');

const onShowPreview = vi.fn();

function Page({ warning = null, unavailable }: { warning?: ReactNode; unavailable?: boolean }) {
  const target = useRef<HTMLDivElement>(null);
  return (
    <>
      <div ref={target} data-testid="square" />
      <PreviewBar
        target={target}
        thumbnail={<svg data-testid="thumb" />}
        action={
          <button type="button" aria-disabled={unavailable}>
            PNG
          </button>
        }
        warning={warning}
        onShowPreview={onShowPreview}
      />
    </>
  );
}

function renderBar(props: Parameters<typeof Page>[0] = {}) {
  const view = render(<Page {...props} />);
  return {
    ...view,
    bar: () => view.container.querySelector<HTMLElement>('[data-preview-bar]')!,
    shown: () => view.container.querySelector('[data-preview-bar="shown"]') !== null,
  };
}

beforeEach(() => {
  intersections.length = 0;
  resizes.length = 0;
  onShowPreview.mockClear();
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  vi.stubGlobal('ResizeObserver', FakeResizeObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.removeAttribute('style');
});

describe('PreviewBar: a press that takes focus out of a text field (AC-08, review G4)', () => {
  const waits = () => document.querySelector('[data-preview-bar-waits]') !== null;
  let field: HTMLInputElement;

  beforeEach(() => {
    vi.useFakeTimers();
    field = document.createElement('input');
    field.type = 'text';
    document.body.append(field);
  });
  afterEach(() => {
    vi.useRealTimers();
    field.remove();
  });

  it.each([
    ['its click', () => fireEvent.click(document.body)],
    ['a scroll that takes the touch', () => fireEvent.pointerCancel(document.body)],
    [
      'a context menu, which takes the click (review H7)',
      () => fireEvent.contextMenu(document.body),
    ],
    ['a key press, if it had no end at all (review H7)', () => fireEvent.keyDown(document.body)],
  ])('keeps the bar away until %s', (_, finish) => {
    renderBar();
    field.focus();
    fireEvent.pointerDown(document.body);
    field.blur();
    expect(waits()).toBe(true);
    finish();
    expect(waits()).toBe(false);
  });

  it('does not wait for ever when the press ends without a click', () => {
    renderBar();
    field.focus();
    fireEvent.pointerDown(document.body);
    fireEvent.pointerUp(document.body);
    expect(waits()).toBe(true);
    vi.runAllTimers();
    expect(waits()).toBe(false);
  });

  it('does not wait when no text field has focus', () => {
    renderBar();
    fireEvent.pointerDown(document.body);
    expect(waits()).toBe(false);
  });
});

describe('PreviewBar: a focused control that the bar would cover (AC-08, review H2)', () => {
  const waits = () => document.querySelector('[data-preview-bar-waits]') !== null;
  let field: HTMLInputElement;
  let control: HTMLButtonElement;
  let top: number;

  beforeEach(() => {
    vi.useFakeTimers();
    field = document.createElement('input');
    field.type = 'text';
    control = document.createElement('button');
    document.body.append(field, control);
    top = 40;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return (this === control ? { top, bottom: top + 44 } : { top: 0, bottom: 105 }) as DOMRect;
    });
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    field.remove();
    control.remove();
  });

  /** A whole tap: the browser moves the focus between the press and the click. */
  function tap() {
    fireEvent.pointerDown(control);
    control.focus();
    fireEvent.pointerUp(control);
    fireEvent.click(control);
    vi.runAllTimers();
  }
  function tapFromField() {
    renderBar();
    scrolledPast();
    field.focus();
    tap();
  }

  it('keeps the bar away, also through the scroll that holds the control in place', () => {
    tapFromField();
    expect(waits()).toBe(true);
    fireEvent.scroll(window);
    expect(waits()).toBe(true);
  });

  it('brings the bar back when the visitor scrolls', () => {
    tapFromField();
    top = 20;
    fireEvent.scroll(window);
    expect(waits()).toBe(false);
  });

  it('brings the bar back when focus goes elsewhere', () => {
    tapFromField();
    control.blur();
    expect(waits()).toBe(false);
  });

  it('keeps the bar from under the finger at the next tap too', () => {
    tapFromField();
    fireEvent.pointerDown(control);
    expect(waits()).toBe(true);
    fireEvent.pointerUp(control);
    fireEvent.click(control);
    vi.runAllTimers();
    expect(waits()).toBe(true);
  });

  describe('when a tap gives no focus, as in Safari (review I2)', () => {
    function tapWithoutFocus(what: Element) {
      renderBar();
      scrolledPast();
      field.focus();
      fireEvent.pointerDown(what);
      fireEvent.pointerUp(what);
      field.blur();
      fireEvent.click(what);
      vi.runAllTimers();
    }

    it('keeps the bar away from the tapped control until the visitor scrolls', () => {
      tapWithoutFocus(control);
      expect(waits()).toBe(true);
      top = 20;
      fireEvent.scroll(window);
      expect(waits()).toBe(false);
    });

    it('brings the bar back when another control gets focus', () => {
      tapWithoutFocus(control);
      const other = document.createElement('button');
      document.body.append(other);
      other.focus();
      expect(waits()).toBe(false);
      other.remove();
    });

    it('keeps the bar away from it when the field loses focus only later (review J1)', () => {
      renderBar();
      scrolledPast();
      field.focus();
      fireEvent.pointerDown(control);
      fireEvent.pointerUp(control);
      fireEvent.click(control);
      vi.runAllTimers();
      field.blur();
      expect(waits()).toBe(true);
      top = 20;
      fireEvent.scroll(window);
      expect(waits()).toBe(false);
    });

    describe('and the bar would cover it only after the tap (review K1)', () => {
      /** The tap is long over and the field still has focus; then the control is at `y`. */
      function tapThenAt(y: number) {
        renderBar();
        scrolledPast();
        field.focus();
        top = 150;
        fireEvent.pointerDown(control);
        fireEvent.pointerUp(control);
        fireEvent.click(control);
        vi.runAllTimers();
        expect(waits()).toBe(false);
        top = y;
      }

      it('keeps the bar away once the field loses focus, until the visitor scrolls', () => {
        tapThenAt(40);
        field.blur();
        expect(waits()).toBe(true);
        top = 20;
        fireEvent.scroll(window);
        expect(waits()).toBe(false);
      });

      it.each([
        ['the control lies below the bar', 105],
        ['the control has been scrolled off the screen', -44],
      ])('does not wait when %s', (_, y) => {
        tapThenAt(y);
        field.blur();
        expect(waits()).toBe(false);
      });

      it('does not wait once the visitor has typed on', () => {
        tapThenAt(40);
        fireEvent.keyDown(field, { key: 'd' });
        field.blur();
        expect(waits()).toBe(false);
      });

      it('leaves the bar there when it is «Text or link» that loses focus', () => {
        renderBar();
        scrolledPast();
        const content = document.createElement('textarea');
        document.body.append(content);
        content.focus();
        fireEvent.pointerDown(control);
        content.blur();
        expect(waits()).toBe(false);
        content.remove();
      });

      it('does not wait for the field itself', () => {
        renderBar();
        scrolledPast();
        fireEvent.pointerDown(field);
        field.focus();
        field.blur();
        expect(waits()).toBe(false);
      });
    });

    it('does not wait after a tap beside the controls', () => {
      tapWithoutFocus(document.body);
      expect(waits()).toBe(false);
    });
  });

  it('brings the bar back at once over a control that lies below it', () => {
    top = 105;
    tapFromField();
    expect(waits()).toBe(false);
  });
});

describe('PreviewBar: a warning that comes up over the focused control (AC-08, review H3)', () => {
  const scrollBy = vi.fn();
  let control: HTMLButtonElement;
  let top: number;
  let squareBottom: number;

  beforeEach(() => {
    scrollBy.mockClear();
    vi.stubGlobal('scrollBy', scrollBy);
    document.documentElement.style.scrollPaddingTop = '200px';
    document.documentElement.style.setProperty('--preview-bar-height', '105px');
    control = document.createElement('button');
    document.body.append(control);
    top = 110;
    squareBottom = -1;
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      return (
        this === control ? { top, bottom: top + 44 } : { top: 0, bottom: squareBottom }
      ) as DOMRect;
    });
    renderBar({ warning: <span>Risk</span> });
  });
  afterEach(() => {
    vi.restoreAllMocks();
    control.remove();
  });

  it('brings the control out from under it, at once', () => {
    control.focus();
    warningIs(87);
    expect(scrollBy.mock.calls).toEqual([[{ top: -90, behavior: 'instant' }]]);
  });

  describe('when a tap gives no focus, as in Safari (review I2)', () => {
    it('brings the tapped control out, a radio by its label too', () => {
      fireEvent.pointerDown(control);
      warningIs(87);
      expect(scrollBy.mock.calls).toEqual([[{ top: -90, behavior: 'instant' }]]);

      scrollBy.mockClear();
      const label = document.createElement('label');
      label.innerHTML = '<span>Olive</span><input type="radio" />';
      document.body.append(label);
      label.getBoundingClientRect = () => ({ top: 120, bottom: 164 }) as DOMRect;
      fireEvent.pointerDown(label.querySelector('span')!);
      warningIs(87);
      expect(scrollBy.mock.calls).toEqual([[{ top: -80, behavior: 'instant' }]]);
      label.remove();
    });

    it.each([
      ['the touch became a scroll', () => fireEvent.pointerCancel(control)],
      ['the next tap was beside the controls', () => fireEvent.pointerDown(document.body)],
      [
        'the next tap was on the bar',
        () => {
          const button = document.querySelector('[data-preview-bar] button')!;
          button.getBoundingClientRect = () => ({ top: 113, bottom: 157 }) as DOMRect;
          fireEvent.pointerDown(button);
        },
      ],
      ['the control has left the page', () => control.remove()],
    ])('moves nothing when %s', (_, then) => {
      fireEvent.pointerDown(control);
      then();
      warningIs(87);
      expect(scrollBy).not.toHaveBeenCalled();
    });

    describe('and the text field keeps it (review J1)', () => {
      let content: HTMLTextAreaElement;
      beforeEach(() => {
        content = document.createElement('textarea');
        content.getBoundingClientRect = () => ({ top: -300, bottom: -200 }) as DOMRect;
        document.body.append(content);
        content.focus();
        fireEvent.pointerDown(control);
      });
      afterEach(() => content.remove());

      it('brings the tapped control out', () => {
        warningIs(87);
        expect(scrollBy.mock.calls).toEqual([[{ top: -90, behavior: 'instant' }]]);
      });

      it('moves nothing once the visitor types in the field again', () => {
        fireEvent.keyDown(content, { key: 'a' });
        warningIs(87);
        expect(scrollBy).not.toHaveBeenCalled();
      });

      it('moves nothing once focus has gone to another control', () => {
        const other = document.createElement('button');
        other.getBoundingClientRect = () => ({ top: 300, bottom: 344 }) as DOMRect;
        document.body.append(other);
        other.focus();
        content.focus();
        warningIs(87);
        expect(scrollBy).not.toHaveBeenCalled();
        other.remove();
      });
    });

    it('moves nothing while a text field has focus', () => {
      const field = document.createElement('input');
      field.type = 'text';
      field.getBoundingClientRect = () => ({ top: 110, bottom: 154 }) as DOMRect;
      document.body.append(field);
      fireEvent.pointerDown(control);
      field.focus();
      warningIs(87);
      expect(scrollBy).not.toHaveBeenCalled();
      field.remove();
    });

    describe('around a hex field (review K2)', () => {
      let field: HTMLInputElement;
      beforeEach(() => {
        field = document.createElement('input');
        field.type = 'text';
        field.getBoundingClientRect = () => ({ top: 120, bottom: 164 }) as DOMRect;
        document.body.append(field);
      });
      afterEach(() => field.remove());

      function tapFieldAndType() {
        fireEvent.pointerDown(field);
        field.focus();
        fireEvent.keyDown(field, { key: 'd' });
      }

      it('moves nothing while the visitor types in the field just tapped', () => {
        tapFieldAndType();
        warningIs(87);
        expect(scrollBy).not.toHaveBeenCalled();
      });

      it('brings the tapped field out once it has lost focus', () => {
        tapFieldAndType();
        field.blur();
        warningIs(87);
        expect(scrollBy.mock.calls).toEqual([[{ top: -80, behavior: 'instant' }]]);
      });

      it('moves nothing after a tap on another control while the field keeps focus (review K1)', () => {
        vi.useFakeTimers();
        field.focus();
        fireEvent.pointerDown(control);
        fireEvent.pointerUp(control);
        fireEvent.click(control);
        vi.runAllTimers();
        warningIs(87);
        vi.useRealTimers();
        expect(scrollBy).not.toHaveBeenCalled();
      });

      it('moves nothing when the visitor types on after tapping another control', () => {
        vi.useFakeTimers();
        field.focus();
        fireEvent.pointerDown(control);
        fireEvent.pointerUp(control);
        fireEvent.click(control);
        vi.runAllTimers();
        fireEvent.keyDown(field, { key: 'd' });
        warningIs(87);
        vi.useRealTimers();
        expect(scrollBy).not.toHaveBeenCalled();
      });
    });
  });

  it('brings out the control that has focus now, not the one touched before (review J3)', () => {
    const touched = document.createElement('button');
    touched.getBoundingClientRect = () => ({ top: 150, bottom: 194 }) as DOMRect;
    document.body.append(touched);
    fireEvent.pointerDown(touched);
    touched.focus();
    control.focus();
    warningIs(87);
    expect(scrollBy.mock.calls).toEqual([[{ top: -90, behavior: 'instant' }]]);
    touched.remove();
  });

  it('counts a control covered by a single pixel', () => {
    top = 191;
    control.focus();
    warningIs(87);
    expect(scrollBy.mock.calls).toEqual([[{ top: -9, behavior: 'instant' }]]);
  });

  it.each([
    ['the control lies below the warning', () => (top = 200)],
    ['the control lies right under the warning (review I1)', () => (top = 193)],
    ['the control has long been scrolled off the screen', () => (top = -300)],
    ['nothing has focus', () => control.blur()],
    ['the square is on screen, so there is no bar', () => (squareBottom = 1)],
  ])('moves nothing when %s', (_, given) => {
    control.focus();
    given();
    warningIs(87);
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('moves nothing while the bar waits: it covers nothing then (review I5)', () => {
    const field = document.createElement('input');
    field.type = 'text';
    document.body.append(field);
    field.focus();
    fireEvent.pointerDown(control);
    control.focus();
    warningIs(87);
    expect(scrollBy).not.toHaveBeenCalled();
    field.remove();
  });

  it('moves nothing on a wide screen, where the CSS shows no bar (review I5)', () => {
    control.focus();
    document.querySelector<HTMLElement>('[data-preview-bar]')!.style.display = 'none';
    warningIs(87);
    expect(scrollBy).not.toHaveBeenCalled();
  });

  it('moves nothing when only the card has focus, as after a tap on the bar', () => {
    const card = document.createElement('section');
    card.tabIndex = -1;
    document.body.append(card);
    card.focus();
    card.getBoundingClientRect = () => ({ top: -100, bottom: 400 }) as DOMRect;
    warningIs(87);
    expect(scrollBy).not.toHaveBeenCalled();
    card.remove();
  });
});

describe('PreviewBar: when it shows (AC-05)', () => {
  it('watches the preview square and starts hidden', () => {
    const { shown, getByTestId } = renderBar();
    expect(watched()!.target).toBe(getByTestId('square'));
    expect(shown()).toBe(false);
  });

  it('shows once the square has left over the top, and hides when any of it is back', () => {
    const { shown, bar } = renderBar();
    square(true, 1);
    expect(shown()).toBe(false);
    square(false, 0);
    expect(shown()).toBe(true);
    expect(bar()).toHaveTextContent('Your code');
    square(true, 1);
    expect(shown()).toBe(false);
  });

  it('stays hidden while the square is still below the screen (AC-02)', () => {
    const { shown } = renderBar();
    square(false, 900);
    expect(shown()).toBe(false);
  });

  it('never shows without IntersectionObserver, and the page works', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { shown } = renderBar();
    expect(shown()).toBe(false);
  });
});

describe('PreviewBar: for touch only (AC-13)', () => {
  it('is hidden from screen readers and has no live region, name or role', () => {
    const { bar } = renderBar({ warning: <span>Risk</span> });
    scrolledPast();
    expect(bar()).toHaveAttribute('aria-hidden', 'true');
    expect(bar()).not.toHaveAttribute('inert');
    expect(bar().querySelector('[aria-live], [role], [aria-label]')).toBeNull();
  });

  it('keeps every control out of the Tab order, also when the action becomes unavailable', () => {
    const { bar, rerender } = renderBar({ warning: <span>Risk</span> });
    scrolledPast();
    const tabIndexes = () => [...bar().querySelectorAll('button')].map((b) => b.tabIndex);
    expect(tabIndexes()).toEqual([-1, -1, -1]);
    rerender(<Page warning={<span>Risk</span>} unavailable />);
    expect(tabIndexes()).toEqual([-1, -1, -1]);
  });

  it('takes no focus from a tap', () => {
    const { bar } = renderBar();
    scrolledPast();
    // fireEvent returns false when the default action, moving focus, was prevented.
    expect(fireEvent.mouseDown(bar().querySelector('button')!)).toBe(false);
  });
});

describe('PreviewBar: back to the card (AC-05, AC-06)', () => {
  it('says what was tapped: the thumbnail or the warning', () => {
    const { getByTestId, getByText } = renderBar({ warning: <span>Risk</span> });
    scrolledPast();
    fireEvent.click(getByTestId('thumb'));
    expect(onShowPreview.mock.calls).toEqual([['thumbnail']]);
    fireEvent.click(getByText('Risk'));
    expect(onShowPreview.mock.calls).toEqual([['thumbnail'], ['warning']]);
  });

  it('leaves a press on the action to the action', () => {
    const { getByText } = renderBar();
    scrolledPast();
    fireEvent.click(getByText('PNG'));
    expect(onShowPreview).not.toHaveBeenCalled();
  });
});

describe('PreviewBar: the height of the warning (AC-08)', () => {
  it('is measured before the bar shows, for the scroll into view that will show it', () => {
    renderBar({ warning: <span>Risk</span> });
    warningIs(67);
    expect(barWarningHeight()).toBe('67px');
  });

  it('is 0px without a warning, when it goes away and after unmount', () => {
    const { rerender, unmount } = renderBar();
    expect(barWarningHeight()).toBe('0px');
    rerender(<Page warning={<span>Risk</span>} />);
    warningIs(67);
    rerender(<Page />);
    expect(barWarningHeight()).toBe('0px');
    rerender(<Page warning={<span>Risk</span>} />);
    warningIs(87);
    unmount();
    expect(barWarningHeight()).toBe('0px');
  });

  it('writes no style attribute inside the page (CSP)', () => {
    const { container } = renderBar({ warning: <span>Risk</span> });
    scrolledPast();
    warningIs(67);
    expect(container.querySelector('[style]')).toBeNull();
  });
});
