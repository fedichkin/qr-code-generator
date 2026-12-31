import { fireEvent, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  COMMITS_DRAFTS_ITSELF,
  COMMITS_DRAFTS_ON_CLICK,
  useCommitOnOutsidePointer,
} from './useCommitOnOutsidePointer';

let field: HTMLInputElement;
let button: HTMLButtonElement;

beforeEach(() => {
  field = document.createElement('input');
  button = document.createElement('button');
  document.body.append(field, button);
});

afterEach(() => {
  field.remove();
  button.remove();
});

function setup(active: boolean, onCommit = vi.fn()) {
  const ref = { current: field };
  const hook = renderHook(
    ({ active, onCommit }) => useCommitOnOutsidePointer(ref, active, onCommit),
    { initialProps: { active, onCommit } },
  );
  return { ...hook, onCommit };
}

describe('useCommitOnOutsidePointer', () => {
  it('commits once on pointerdown outside the field, before the click runs', () => {
    const { onCommit } = setup(true);
    const seenAtClick: number[] = [];
    button.addEventListener('click', () => seenAtClick.push(onCommit.mock.calls.length));

    fireEvent.pointerDown(button);
    fireEvent.click(button);

    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(seenAtClick).toEqual([1]);
  });

  it('does not commit on pointerdown inside the field', () => {
    const { onCommit } = setup(true);
    fireEvent.pointerDown(field);
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('leaves the commit to an element that commits drafts itself, and to its descendants', () => {
    const { onCommit } = setup(true);
    const actions = document.createElement('div');
    actions.setAttribute(COMMITS_DRAFTS_ITSELF, '');
    const inner = document.createElement('button');
    actions.append(inner);
    document.body.append(actions);

    fireEvent.pointerDown(actions);
    fireEvent.pointerDown(inner);

    expect(onCommit).not.toHaveBeenCalled();
    actions.remove();
  });

  it('reports a press inside a self-committing element until its click — a tap blurs after pointerup', () => {
    const { result, onCommit } = setup(true);
    const actions = document.createElement('div');
    actions.setAttribute(COMMITS_DRAFTS_ITSELF, '');
    document.body.append(actions);

    expect(result.current()).toBe(false);
    fireEvent.pointerDown(actions);
    expect(result.current()).toBe(true);
    fireEvent.pointerUp(actions);
    expect(result.current()).toBe(true);
    fireEvent.click(actions);
    expect(result.current()).toBe(false);
    expect(onCommit).not.toHaveBeenCalled();
    fireEvent.pointerDown(actions);
    fireEvent.pointerCancel(actions);
    expect(result.current()).toBe(false);
    fireEvent.pointerDown(button);
    expect(result.current()).toBe(false);
    actions.remove();
  });

  it.each([
    ['released outside it', (pressed: HTMLElement) => fireEvent.pointerUp(pressed.parentElement!)],
    ['cancelled', (pressed: HTMLElement) => fireEvent.pointerCancel(pressed)],
    ['followed by a click elsewhere', () => fireEvent.click(document.body)],
    ['followed by a key press', () => fireEvent.keyDown(document.body, { key: 'Tab' })],
  ])('commits once when a press on a self-committing element is %s', (_, finish) => {
    const { result, onCommit } = setup(true);
    const own = document.createElement('button');
    own.setAttribute(COMMITS_DRAFTS_ITSELF, '');
    document.body.append(own);

    fireEvent.pointerDown(own);
    finish(own);
    // The commit comes from the ending itself, not from any click after it ...
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(result.current()).toBe(false);
    // ... and a later click does not commit the same draft again.
    fireEvent.click(document.body);
    expect(onCommit).toHaveBeenCalledTimes(1);
    own.remove();
  });

  it('leaves the commit to a pressed self-committing element released and clicked on itself', () => {
    const { onCommit } = setup(true);
    const own = document.createElement('button');
    own.setAttribute(COMMITS_DRAFTS_ITSELF, '');
    document.body.append(own);

    fireEvent.pointerDown(own);
    fireEvent.pointerUp(own);
    fireEvent.click(own);

    expect(onCommit).not.toHaveBeenCalled();
    own.remove();
  });

  it('treats a non-main-button press on a self-committing element as an ordinary outside press (AC-02)', () => {
    const { result, onCommit } = setup(true);
    const own = document.createElement('button');
    own.setAttribute(COMMITS_DRAFTS_ITSELF, '');
    document.body.append(own);

    fireEvent.pointerDown(own, { button: 2 });

    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(result.current()).toBe(false);
    own.remove();
  });

  it('a key press inside the field while a press is pending only clears the press — back to typing (AC-04)', () => {
    const { result, onCommit } = setup(true);
    const own = document.createElement('button');
    own.setAttribute(COMMITS_DRAFTS_ITSELF, '');
    document.body.append(own);

    fireEvent.pointerDown(own);
    fireEvent.pointerUp(own);
    expect(result.current()).toBe(true);
    fireEvent.keyDown(field, { key: '2' });

    expect(onCommit).not.toHaveBeenCalled();
    expect(result.current()).toBe(false);
    own.remove();
  });

  it('commits once when a main-button press opens the context menu after focus left the field — Ctrl+click on macOS (AC-02)', () => {
    const { result, onCommit } = setup(true);
    const own = document.createElement('button');
    own.setAttribute(COMMITS_DRAFTS_ITSELF, '');
    document.body.append(own);
    field.focus();

    fireEvent.pointerDown(own, { button: 0 });
    own.focus();
    fireEvent.contextMenu(own);

    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(result.current()).toBe(false);
    fireEvent.pointerUp(own);
    expect(onCommit).toHaveBeenCalledTimes(1);
    own.remove();
  });

  it('a context menu with focus still in the field only clears the press — a long press (AC-04)', () => {
    const { result, onCommit } = setup(true);
    const own = document.createElement('button');
    own.setAttribute(COMMITS_DRAFTS_ITSELF, '');
    document.body.append(own);
    field.focus();

    fireEvent.pointerDown(own, { pointerType: 'touch' });
    fireEvent.contextMenu(own);

    expect(onCommit).not.toHaveBeenCalled();
    expect(result.current()).toBe(false);
    own.remove();
  });

  it('commits on a tap on empty page space', () => {
    const { onCommit } = setup(true);
    fireEvent.pointerDown(document.body);
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it('does not listen while the field is clean', () => {
    const { onCommit } = setup(false);
    fireEvent.pointerDown(button);
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('stops listening once the field becomes clean', () => {
    const { onCommit, rerender } = setup(true);
    rerender({ active: false, onCommit });
    fireEvent.pointerDown(button);
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('stops listening once unmounted', () => {
    const { onCommit, unmount } = setup(true);
    unmount();
    fireEvent.pointerDown(button);
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('is not stopped by a bubbling stopPropagation on the target', () => {
    const { onCommit } = setup(true);
    button.addEventListener('pointerdown', (event) => event.stopPropagation());
    fireEvent.pointerDown(button);
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it('calls the latest onCommit without re-subscribing', () => {
    const add = vi.spyOn(document, 'addEventListener');
    const { onCommit, rerender } = setup(true);
    const latest = vi.fn();
    rerender({ active: true, onCommit: latest });
    fireEvent.pointerDown(button);
    expect(onCommit).not.toHaveBeenCalled();
    expect(latest).toHaveBeenCalledTimes(1);
    expect(add.mock.calls.filter(([type]) => type === 'pointerdown')).toHaveLength(1);
  });
});

describe('a press in a part of the page that the commit may move (c3-redesign review F2)', () => {
  let part: HTMLElement;
  let control: HTMLButtonElement;

  beforeEach(() => {
    part = document.createElement('div');
    part.setAttribute(COMMITS_DRAFTS_ON_CLICK, '');
    control = document.createElement('button');
    part.append(control);
    document.body.append(part);
  });
  afterEach(() => part.remove());

  it('commits on the click of the pressed control, once, after the control has acted', () => {
    const { result, onCommit } = setup(true);
    const seenAtClick: number[] = [];
    control.addEventListener('click', () => seenAtClick.push(onCommit.mock.calls.length));

    fireEvent.pointerDown(control);
    fireEvent.pointerUp(control);
    expect(onCommit).not.toHaveBeenCalled();
    expect(result.current()).toBe(true);
    fireEvent.click(control);

    expect(seenAtClick).toEqual([0]);
    expect(onCommit).toHaveBeenCalledTimes(1);
    expect(result.current()).toBe(false);
  });

  it.each([
    ['cancelled by a scroll', () => fireEvent.pointerCancel(control)],
    ['released outside the control', () => fireEvent.pointerUp(part)],
  ])('commits at once when the press is %s', (_, finish) => {
    const { onCommit } = setup(true);
    fireEvent.pointerDown(control);
    finish();
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it('commits at once on a press beside the controls: a tap there may send no click', () => {
    const { onCommit } = setup(true);
    fireEvent.pointerDown(part);
    expect(onCommit).toHaveBeenCalledTimes(1);
  });
});
