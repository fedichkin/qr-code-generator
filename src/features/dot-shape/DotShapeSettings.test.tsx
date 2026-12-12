import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_STYLE, type DotShape, type HexColor, type StyleSettings } from '@/core/style';
import { DotShapeSettings } from './index';

const STYLE: StyleSettings = {
  ...DEFAULT_STYLE,
  moduleColor: '#2a1e16' as HexColor,
  backgroundColor: '#fde8d7' as HexColor,
};

function renderSettings(dotShape: DotShape = 'square') {
  const onStyleChange = vi.fn();
  const style = { ...STYLE, dotShape };
  const view = render(<DotShapeSettings style={style} onStyleChange={onStyleChange} />);
  const group = within(screen.getByRole('group', { name: 'Dot shape' }));
  return { onStyleChange, group, view, style };
}

describe('DotShapeSettings', () => {
  it('is one group "Dot shape" with a heading and the radios Square, Rounded, Circle in that order', () => {
    const { group } = renderSettings();

    expect(screen.getByRole('heading', { level: 2, name: 'Dot shape' })).toBeInTheDocument();
    expect(
      group.getAllByRole('radio').map((radio) => radio.getAttribute('aria-label') ?? ''),
    ).toEqual(['', '', '']);
    expect(group.getAllByRole('radio').map((radio) => (radio as HTMLInputElement).value)).toEqual([
      'square',
      'rounded',
      'circle',
    ]);
    for (const name of ['Square', 'Rounded', 'Circle']) {
      expect(group.getByRole('radio', { name })).toBeInTheDocument();
    }
    const names = new Set(group.getAllByRole('radio').map((radio) => radio.getAttribute('name')));
    expect(names.size).toBe(1);
  });

  it.each(['square', 'rounded', 'circle'] as const)('checks the applied shape %s only', (shape) => {
    const { group } = renderSettings(shape);
    const checked = group
      .getAllByRole('radio')
      .filter((radio) => (radio as HTMLInputElement).checked);

    expect(checked.map((radio) => (radio as HTMLInputElement).value)).toEqual([shape]);
  });

  it('a click on Circle sends up the same style with only dotShape changed', async () => {
    const { group, onStyleChange, style } = renderSettings();

    await userEvent.click(group.getByRole('radio', { name: 'Circle' }));

    expect(onStyleChange).toHaveBeenCalledTimes(1);
    expect(onStyleChange).toHaveBeenCalledWith({ ...style, dotShape: 'circle' });
  });

  it('a click on the visible card (its label) chooses the shape too', async () => {
    const { group, onStyleChange, style } = renderSettings();

    await userEvent.click(group.getByText('Rounded'));

    expect(onStyleChange).toHaveBeenCalledWith({ ...style, dotShape: 'rounded' });
  });

  it('a click or Space on the shape already chosen changes nothing', async () => {
    const { group, onStyleChange } = renderSettings('rounded');
    const rounded = group.getByRole('radio', { name: 'Rounded' });

    await userEvent.click(rounded);
    rounded.focus();
    await userEvent.keyboard(' ');

    expect(onStyleChange).not.toHaveBeenCalled();
    expect(rounded).toBeChecked();
  });

  it('ignores a value outside the set: no style goes up and the applied shape stays checked', () => {
    const { group, onStyleChange } = renderSettings('square');
    const circle = group.getByRole('radio', { name: 'Circle' }) as HTMLInputElement;
    circle.value = 'diamond';

    fireEvent.click(circle);

    expect(onStyleChange).not.toHaveBeenCalled();
    expect(group.getByRole('radio', { name: 'Square' })).toBeChecked();
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
  });

  it('shows each shape as a decorative thumbnail with a visible name, and a ✓ on the chosen one', () => {
    const { group, view } = renderSettings('circle');
    const radios = group.getAllByRole('radio');

    for (const radio of radios) {
      const label = view.container.querySelector(`label[for="${radio.id}"]`)!;
      expect(label.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    }
    const checks = view.container.querySelectorAll('[data-check]');
    expect(checks).toHaveLength(1);
    expect(checks[0]).toHaveAttribute('aria-hidden', 'true');
    expect(checks[0]!.closest('label')!.getAttribute('for')).toBe(
      group.getByRole('radio', { name: 'Circle' }).id,
    );
  });

  it('draws the same thumbnails whatever colours the visitor applied', () => {
    const { view } = renderSettings();
    const before = view.container.querySelector('fieldset')!.innerHTML;
    view.rerender(
      <DotShapeSettings
        style={{
          ...STYLE,
          moduleColor: '#ff6633' as HexColor,
          backgroundColor: '#000000' as HexColor,
        }}
        onStyleChange={vi.fn()}
      />,
    );

    expect(view.container.querySelector('fieldset')!.innerHTML).toBe(before);
    expect(before).not.toMatch(/#[0-9a-f]{6}|style=/i);
  });
});
