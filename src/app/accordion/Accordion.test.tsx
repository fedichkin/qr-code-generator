import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Accordion, type AccordionItem } from './index';

type Id = 'colors' | 'shapes';

const ITEMS: readonly AccordionItem<Id>[] = [
  {
    id: 'colors',
    title: 'Colors',
    summary: <i data-testid="dots" />,
    summaryText: 'Black, White, Same as module color',
    content: <input aria-label="Hex code" />,
  },
  {
    id: 'shapes',
    title: 'Shapes',
    summary: 'Square · Square · Square',
    summaryText: 'Square · Square · Square',
    content: <button type="button">Inside shapes</button>,
  },
];

const onToggle = vi.fn();

function Page({ initial = 'colors' }: { initial?: Id | null }) {
  const [openId, setOpenId] = useState<Id | null>(initial);
  return (
    <Accordion
      items={ITEMS}
      openId={openId}
      headingLevel={3}
      onToggle={(id, button) => {
        onToggle(id, button);
        setOpenId((open) => (open === id ? null : id));
      }}
    />
  );
}

const colors = () => screen.getByRole('button', { name: /^Colors\b/ });
const shapes = () => screen.getByRole('button', { name: /^Shapes\b/ });

describe('Accordion (c3-redesign ADR-0007, AC-03, AC-13)', () => {
  it('puts each header button into a heading of the given level', () => {
    render(<Page />);
    const headings = screen.getAllByRole('heading', { level: 3 });
    expect(headings.map((h) => within(h).getByRole('button'))).toEqual([colors(), shapes()]);
  });

  it('names a header by its title and its summary in words; the drawn summary is hidden', () => {
    const { container } = render(<Page />);
    expect(colors()).toHaveAccessibleName('Colors Black, White, Same as module color');
    expect(shapes()).toHaveAccessibleName('Shapes Square · Square · Square');
    expect(screen.getByTestId('dots').closest('[aria-hidden="true"]')).not.toBeNull();
    for (const svg of container.querySelectorAll('svg')) {
      expect(svg).toHaveAttribute('aria-hidden', 'true');
    }
  });

  it('says which one is open and points at its panel, a region named by the header', () => {
    render(<Page />);
    expect(colors()).toHaveAttribute('aria-expanded', 'true');
    expect(shapes()).toHaveAttribute('aria-expanded', 'false');
    const panel = document.getElementById(colors().getAttribute('aria-controls')!)!;
    expect(panel).toBeVisible();
    expect(panel).toHaveAttribute('role', 'region');
    expect(panel).toHaveAttribute('aria-labelledby', colors().id);
    expect(within(panel).getByRole('textbox')).toBeInTheDocument();
    expect(document.getElementById(shapes().getAttribute('aria-controls')!)).not.toBeVisible();
  });

  it('reports the pressed header with its button', async () => {
    render(<Page />);
    await userEvent.click(shapes());
    expect(onToggle).toHaveBeenLastCalledWith('shapes', shapes());
  });

  it('has at most one open item, and none after a press on the open one', async () => {
    render(<Page />);
    const open = () => [colors(), shapes()].map((b) => b.getAttribute('aria-expanded'));
    await userEvent.click(shapes());
    expect(open()).toEqual(['false', 'true']);
    expect(shapes()).toHaveFocus();
    await userEvent.click(shapes());
    expect(open()).toEqual(['false', 'false']);
  });

  it('keeps what is inside a closed panel, out of sight and out of the Tab order (AC-04)', async () => {
    render(<Page />);
    await userEvent.type(screen.getByRole('textbox'), '12345g');
    await userEvent.click(shapes());
    expect(screen.queryByRole('textbox')).toBeNull();
    colors().focus();
    await userEvent.tab();
    expect(shapes()).toHaveFocus();
    await userEvent.click(colors());
    expect(screen.getByRole('textbox')).toHaveValue('12345g');
  });
});
