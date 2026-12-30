import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MODULE_SWATCHES, PUPIL_SWATCHES } from '@/core/colors';
import type { HexColor } from '@/core/style';
import { ColorField, type ColorFieldProps } from './ColorField';

const c = (value: string) => value as HexColor;

function renderField(props: Partial<ColorFieldProps> = {}) {
  const handlers = {
    onSwatch: vi.fn(),
    onPickerInput: vi.fn(),
    onPickerChange: vi.fn(),
    onDraftChange: vi.fn(),
    onCommit: vi.fn(),
  };
  const all: ColorFieldProps = {
    legend: 'Module color',
    pickerLabel: 'Pick module color',
    swatches: MODULE_SWATCHES,
    applied: c('#000000'),
    draft: null,
    message: null,
    ...handlers,
    ...props,
  };
  const view = render(<ColorField {...all} />);
  const group = within(screen.getByRole('group', { name: 'Module color' }));
  const rerender = (next: Partial<ColorFieldProps>) =>
    view.rerender(<ColorField {...all} {...next} />);
  return { ...handlers, group, rerender, all };
}

function slotOf(field: HTMLElement) {
  return document.getElementById(field.getAttribute('aria-describedby')!)!;
}

describe('ColorField', () => {
  it('renders a named group of six radio swatches named "<Name> <hex>"', () => {
    const { group } = renderField();
    expect(group.getAllByRole('radio')).toHaveLength(6);
    for (const name of [
      'Black #000000',
      'Espresso #2a1e16',
      'Burgundy #7a1f2b',
      'Rust #9a3b12',
      'Olive #4a5a1c',
      'Plum #4b2a4f',
    ]) {
      expect(group.getByRole('radio', { name })).toBeInTheDocument();
    }
  });

  it('checks the swatch of the applied color', () => {
    const { group } = renderField({ applied: c('#2a1e16') });
    expect(group.getByRole('radio', { name: 'Espresso #2a1e16' })).toBeChecked();
    expect(group.getAllByRole('radio').filter((r) => (r as HTMLInputElement).checked)).toHaveLength(
      1,
    );
  });

  it('checks no swatch for a custom color', () => {
    const { group } = renderField({ applied: c('#ff6b35') });
    expect(group.getAllByRole('radio').some((r) => (r as HTMLInputElement).checked)).toBe(false);
  });

  it('marks the checked swatch with a shape, not only a color', () => {
    const { group } = renderField({ applied: c('#2a1e16') });
    const label = document.querySelector(
      `label[for="${group.getByRole('radio', { name: 'Espresso #2a1e16' }).id}"]`,
    )!;
    expect(label.querySelector('svg.tabler-icon-check[aria-hidden="true"]')).not.toBeNull();
  });

  it('sets the swatch fill through the CSSOM, never a style attribute in the markup', () => {
    const { group } = renderField();
    const radio = group.getByRole('radio', { name: 'Rust #9a3b12' });
    const label = document.querySelector<HTMLElement>(`label[for="${radio.id}"]`)!;
    expect(label.style.getPropertyValue('--swatch')).toBe('#9a3b12');
  });

  it('reports a clicked swatch with its color', async () => {
    const user = userEvent.setup();
    const { group, onSwatch } = renderField();
    await user.click(group.getByRole('radio', { name: 'Olive #4a5a1c' }));
    expect(onSwatch).toHaveBeenCalledWith('#4a5a1c');
  });

  it('reports the swatch an arrow key moves to', async () => {
    const user = userEvent.setup();
    const { group, onSwatch } = renderField();
    group.getByRole('radio', { name: 'Black #000000' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onSwatch).toHaveBeenCalledWith('#2a1e16');
  });

  it('keeps checked on the applied swatch when the parent refuses the new one', async () => {
    const user = userEvent.setup();
    const { group } = renderField({ applied: c('#000000') });
    await user.click(group.getByRole('radio', { name: 'Plum #4b2a4f' }));
    expect(group.getByRole('radio', { name: 'Black #000000' })).toBeChecked();
    expect(group.getByRole('radio', { name: 'Plum #4b2a4f' })).not.toBeChecked();
  });

  it('gives the hex field a visible label and phone-safe attributes (AC-09)', () => {
    const { group } = renderField();
    const field = group.getByRole('textbox', { name: 'Hex code' });
    expect(field).toHaveAttribute('type', 'text');
    expect(field).toHaveAttribute('autocomplete', 'off');
    expect(field).toHaveAttribute('autocapitalize', 'off');
    expect(field).toHaveAttribute('autocorrect', 'off');
    expect(field).toHaveAttribute('spellcheck', 'false');
    expect(field).toHaveAttribute('inputmode', 'text');
    expect(field).toHaveValue('#000000');
  });

  it('shows the draft instead of the applied color while one exists', () => {
    const { group } = renderField({ draft: 'ff6' });
    expect(group.getByRole('textbox', { name: 'Hex code' })).toHaveValue('ff6');
  });

  it('reports typing as a draft change only, without committing', async () => {
    const user = userEvent.setup();
    const { group, onDraftChange, onCommit } = renderField();
    const field = group.getByRole('textbox', { name: 'Hex code' });
    await user.click(field);
    await user.keyboard('1');
    expect(onDraftChange).toHaveBeenCalledWith('#0000001');
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('commits on Enter without submitting anything', async () => {
    const user = userEvent.setup();
    const { group, onCommit } = renderField({ draft: '#ff6633' });
    await user.type(group.getByRole('textbox', { name: 'Hex code' }), '{Enter}');
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it('commits on blur', () => {
    const { group, onCommit } = renderField({ draft: '#ff6633' });
    const field = group.getByRole('textbox', { name: 'Hex code' });
    field.focus();
    field.blur();
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it('commits a dirty draft on pointerdown outside the field, but not inside it', () => {
    const { group, onCommit } = renderField({ draft: '#ff6633' });
    fireEvent.pointerDown(group.getByRole('textbox', { name: 'Hex code' }));
    expect(onCommit).not.toHaveBeenCalled();
    fireEvent.pointerDown(document.body);
    expect(onCommit).toHaveBeenCalledTimes(1);
  });

  it('does not commit a clean field on pointerdown outside', () => {
    const { onCommit } = renderField({ draft: null });
    fireEvent.pointerDown(document.body);
    expect(onCommit).not.toHaveBeenCalled();
  });

  it('keeps an empty polite slot linked to the field while there is no message', () => {
    const { group } = renderField({ draft: 'ff' });
    const field = group.getByRole('textbox', { name: 'Hex code' });
    const slot = slotOf(field);
    expect(slot).toHaveAttribute('aria-live', 'polite');
    expect(slot).toHaveTextContent('');
    expect(field).not.toHaveAttribute('aria-invalid');
  });

  it('explains invalid-hex in the slot and marks the field invalid', () => {
    const { group } = renderField({ draft: 'orange', message: 'invalid-hex' });
    const field = group.getByRole('textbox', { name: 'Hex code' });
    expect(slotOf(field)).toHaveTextContent(
      'Enter 3 or 6 hex digits, with or without #, like #ff6633.',
    );
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveValue('orange');
  });

  it('explains same-colors in the slot without marking the field invalid', () => {
    const { group } = renderField({ message: 'same-colors' });
    const field = group.getByRole('textbox', { name: 'Hex code' });
    expect(slotOf(field)).toHaveTextContent('Module and background colors must be different.');
    expect(field).not.toHaveAttribute('aria-invalid');
  });

  it('replaces the slot text node when the same refusal repeats, so it is announced again', () => {
    const { group, rerender } = renderField({ message: 'same-colors', messageKey: 1 });
    const slot = slotOf(group.getByRole('textbox', { name: 'Hex code' }));
    const first = slot.firstElementChild;
    rerender({ message: 'same-colors', messageKey: 2 });
    expect(slot.firstElementChild).not.toBe(first);
    expect(slot).toHaveTextContent('Module and background colors must be different.');
  });

  it('reports picker drags as input and the finished pick as change', () => {
    const { group, onPickerInput, onPickerChange } = renderField();
    const picker = group.getByLabelText('Pick module color');
    expect(picker).toHaveAttribute('type', 'color');

    fireEvent.input(picker, { target: { value: '#123456' } });
    expect(onPickerInput).toHaveBeenLastCalledWith('#123456');
    expect(onPickerChange).not.toHaveBeenCalled();

    fireEvent.change(picker, { target: { value: '#123456' } });
    expect(onPickerChange).toHaveBeenCalledWith('#123456');
  });

  it('returns the picker to the applied color after a refused pick', () => {
    const { group, rerender } = renderField({ applied: c('#000000') });
    const picker = group.getByLabelText<HTMLInputElement>('Pick module color');
    expect(picker.value).toBe('#000000');

    fireEvent.change(picker, { target: { value: '#ffffff' } });
    rerender({ applied: c('#000000'), message: 'same-colors', messageKey: 1 });
    expect(picker.value).toBe('#000000');

    rerender({ applied: c('#2a1e16'), message: null });
    expect(picker.value).toBe('#2a1e16');
  });
});

describe('ColorField with a "Same as module color" option', () => {
  function renderPupil(
    follow: { color: string; selected: boolean },
    props: Partial<ColorFieldProps> = {},
  ) {
    const onSelect = vi.fn();
    const handlers = {
      onSwatch: vi.fn(),
      onPickerInput: vi.fn(),
      onPickerChange: vi.fn(),
      onDraftChange: vi.fn(),
      onCommit: vi.fn(),
    };
    const all = (f: { color: string; selected: boolean }, next: Partial<ColorFieldProps> = {}) => (
      <ColorField
        legend="Pupil color"
        pickerLabel="Pick pupil color"
        swatches={PUPIL_SWATCHES}
        applied={c(f.color)}
        draft={null}
        message={null}
        follow={{
          label: 'Same as module color',
          color: c(f.color),
          selected: f.selected,
          onSelect,
        }}
        {...handlers}
        {...props}
        {...next}
      />
    );
    const view = render(all(follow));
    const group = within(screen.getByRole('group', { name: 'Pupil color' }));
    const rerender = (
      f: { color: string; selected: boolean },
      next: Partial<ColorFieldProps> = {},
    ) => view.rerender(all(f, next));
    return { ...handlers, onSelect, group, rerender };
  }

  it('puts "Same as module color" first in the same radio group as the five swatches', () => {
    const { group } = renderPupil({ color: '#000000', selected: true });
    const radios = group.getAllByRole('radio') as HTMLInputElement[];

    expect(radios).toHaveLength(6);
    expect(radios[0]).toBe(group.getByRole('radio', { name: /^Same as module color/ }));
    expect(new Set(radios.map((radio) => radio.name)).size).toBe(1);
    expect(group.getByText('Same as module color')).toBeVisible();
  });

  it('checks only "Same as module color" while following, even when a swatch has that color', () => {
    const { group } = renderPupil({ color: '#2a1e16', selected: true });
    const checked = (group.getAllByRole('radio') as HTMLInputElement[]).filter((r) => r.checked);

    expect(checked).toEqual([group.getByRole('radio', { name: /^Same as module color/ })]);
    expect(group.getByRole('radio', { name: 'Espresso #2a1e16' })).not.toBeChecked();
  });

  it('marks the chosen option with a check, not only a color', () => {
    const { group } = renderPupil({ color: '#000000', selected: true });
    const radio = group.getByRole('radio', { name: /^Same as module color/ });
    const label = document.querySelector(`label[for="${radio.id}"]`)!;

    expect(label.querySelector('svg.tabler-icon-check[aria-hidden="true"]')).not.toBeNull();
  });

  it('checks neither the option nor a swatch for a custom color outside the set', () => {
    const { group } = renderPupil({ color: '#000000', selected: false }, { applied: c('#c8553d') });

    expect((group.getAllByRole('radio') as HTMLInputElement[]).some((r) => r.checked)).toBe(false);
  });

  it('checks the matching swatch for a custom swatch color, not the option', () => {
    const { group } = renderPupil({ color: '#000000', selected: false }, { applied: c('#9a3b12') });

    expect(group.getByRole('radio', { name: 'Rust #9a3b12' })).toBeChecked();
    expect(group.getByRole('radio', { name: /^Same as module color/ })).not.toBeChecked();
  });

  it('shows the module color in the hex field and the picker while following, and follows it', () => {
    // `applied` is a stale custom color: while following, the module color wins.
    const { group, rerender } = renderPupil(
      { color: '#2a1e16', selected: true },
      { applied: c('#c8553d') },
    );
    const field = group.getByLabelText<HTMLInputElement>('Hex code');
    const picker = group.getByLabelText<HTMLInputElement>('Pick pupil color');

    expect(field.value).toBe('#2a1e16');
    expect(picker.value).toBe('#2a1e16');

    rerender({ color: '#7a1f2b', selected: true });
    expect(field.value).toBe('#7a1f2b');
    expect(picker.value).toBe('#7a1f2b');
  });

  it('fills the option circle with the module color through the CSSOM, also when not chosen', () => {
    const { group } = renderPupil({ color: '#4a5a1c', selected: false }, { applied: c('#c8553d') });
    const radio = group.getByRole('radio', { name: /^Same as module color/ });
    const label = document.querySelector<HTMLElement>(`label[for="${radio.id}"]`)!;

    expect(
      [label, ...label.querySelectorAll<HTMLElement>('*')].some(
        (el) => el.style.getPropertyValue('--swatch') === '#4a5a1c',
      ),
    ).toBe(true);
  });

  it('reports a click on the option', async () => {
    const user = userEvent.setup();
    const { group, onSelect, onSwatch } = renderPupil(
      { color: '#000000', selected: false },
      { applied: c('#c8553d') },
    );

    await user.click(group.getByText('Same as module color'));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSwatch).not.toHaveBeenCalled();
  });

  it('reports a click on the option when it is already chosen', async () => {
    const user = userEvent.setup();
    const { group, onSelect } = renderPupil({ color: '#000000', selected: true });

    await user.click(group.getByRole('radio', { name: /^Same as module color/ }));

    expect(onSelect).toHaveBeenCalledTimes(1);
  });

  it('an arrow key moves from the option to the first swatch', async () => {
    const user = userEvent.setup();
    const { group, onSwatch } = renderPupil({ color: '#000000', selected: true });

    await user.tab();
    expect(group.getByRole('radio', { name: /^Same as module color/ })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(onSwatch).toHaveBeenCalledWith('#2a1e16');
  });

  it('renders no such option without `follow`', () => {
    const { group } = renderField();

    expect(group.queryByRole('radio', { name: /Same as module color/ })).toBeNull();
    expect(group.getAllByRole('radio')).toHaveLength(6);
  });
});
