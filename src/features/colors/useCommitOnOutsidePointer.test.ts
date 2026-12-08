import { fireEvent, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCommitOnOutsidePointer } from './useCommitOnOutsidePointer';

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
