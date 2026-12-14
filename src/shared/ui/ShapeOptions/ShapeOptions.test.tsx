import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ShapeOptions, type ShapeOptionsProps } from './index';

type Shape = 'square' | 'rounded' | 'circle';
const VALUES: readonly Shape[] = ['square', 'rounded', 'circle'];
const LABELS: Record<Shape, string> = { square: 'Square', rounded: 'Rounded', circle: 'Circle' };

function renderOptions(props: Partial<ShapeOptionsProps<Shape>> = {}) {
  const onChoose = vi.fn();
  const view = render(
    <ShapeOptions<Shape>
      legend="Frame shape"
      values={VALUES}
      selected="square"
      label={(value) => LABELS[value]}
      renderThumbnail={(value) => <svg data-testid={`thumb-${value}`} aria-hidden="true" />}
      onChoose={onChoose}
      {...props}
    />,
  );
  const group = within(screen.getByRole('group', { name: props.legend ?? 'Frame shape' }));
  return { onChoose, group, view };
}

describe('ShapeOptions', () => {
  it('is a group named by its legend, with an h2 heading by default', () => {
    renderOptions();

    expect(screen.getByRole('heading', { level: 2, name: 'Frame shape' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 3 })).toBeNull();
  });

  it('renders the legend heading as h3 when asked', () => {
    renderOptions({ headingLevel: 3, legend: 'Pupil shape' });

    expect(screen.getByRole('heading', { level: 3, name: 'Pupil shape' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
  });

  it('styles a nested h3 legend apart from a top-level h2 one', () => {
    const { view } = renderOptions();
    const top = screen.getByRole('heading', { level: 2 }).className;
    view.unmount();
    renderOptions({ headingLevel: 3 });

    expect(screen.getByRole('heading', { level: 3 }).className).not.toBe(top);
  });

  it('renders one native radio per value, in order, named by the visible label, in one group', () => {
    const { group } = renderOptions();
    const radios = group.getAllByRole('radio') as HTMLInputElement[];

    expect(radios.map((radio) => radio.value)).toEqual(['square', 'rounded', 'circle']);
    for (const name of ['Square', 'Rounded', 'Circle']) {
      expect(group.getByRole('radio', { name })).toBeInTheDocument();
      expect(group.getByText(name)).toBeVisible();
    }
    expect(new Set(radios.map((radio) => radio.name)).size).toBe(1);
    for (const value of VALUES) expect(screen.getByTestId(`thumb-${value}`)).toBeInTheDocument();
  });

  it.each(VALUES)('checks only the selected value %s and marks only it with ✓', (selected) => {
    const { group, view } = renderOptions({ selected });
    const checked = (group.getAllByRole('radio') as HTMLInputElement[]).filter((r) => r.checked);

    expect(checked.map((radio) => radio.value)).toEqual([selected]);
    const marks = view.container.querySelectorAll('[data-check]');
    expect(marks).toHaveLength(1);
    expect(marks[0]).toHaveAttribute('aria-hidden', 'true');
    expect(marks[0]!.closest('label')).toHaveTextContent(LABELS[selected]);
  });

  it('Tab enters the group on the selected value', async () => {
    const { group } = renderOptions({ selected: 'rounded' });

    await userEvent.tab();

    expect(group.getByRole('radio', { name: 'Rounded' })).toHaveFocus();
  });

  it('an arrow key chooses the next value', async () => {
    const { group, onChoose } = renderOptions({ selected: 'square' });

    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');

    expect(onChoose).toHaveBeenCalledWith('rounded');
    expect(group.getByRole('radio', { name: 'Rounded' })).toHaveFocus();
  });

  it('a click on a card passes its raw value up', async () => {
    const { onChoose } = renderOptions();

    await userEvent.click(screen.getByText('Circle'));

    expect(onChoose).toHaveBeenCalledTimes(1);
    expect(onChoose).toHaveBeenCalledWith('circle');
  });

  it('passes a tampered value up unchecked — the feature guards it', () => {
    const { group, onChoose } = renderOptions();
    const radio = group.getByRole('radio', { name: 'Circle' }) as HTMLInputElement;
    radio.value = 'circle" onload="';

    fireEvent.click(radio);

    expect(onChoose).toHaveBeenCalledWith('circle" onload="');
  });
});
