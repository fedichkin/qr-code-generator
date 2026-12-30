import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from './index';

describe('Button', () => {
  it('is a plain button named by its text; the icon adds nothing to the name', () => {
    const { container } = render(<Button icon="download">PNG</Button>);
    const button = screen.getByRole('button', { name: 'PNG' });
    expect(button).toHaveAttribute('type', 'button');
    expect(container.querySelector('svg')).toHaveClass('tabler-icon-download');
  });

  it.each(['primary', 'outline', 'soft', 'plain'] as const)('has the variant %s', (variant) => {
    render(<Button variant={variant}>PNG</Button>);
    expect(screen.getByRole('button')).toHaveClass(variant);
  });

  it.each(['lg', 'md', 'sm'] as const)('has the size %s', (size) => {
    render(<Button size={size}>PNG</Button>);
    expect(screen.getByRole('button')).toHaveClass(size);
  });

  it('is plain and md unless told otherwise', () => {
    render(<Button>Swap colors</Button>);
    expect(screen.getByRole('button')).toHaveClass('plain', 'md');
  });

  it('stays focusable and clickable when aria-disabled: the owner decides what a press does', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button aria-disabled aria-describedby="why" onClick={onClick}>
        PNG
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'PNG' });
    await user.tab();
    expect(button).toHaveFocus();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    expect(button).toHaveAttribute('aria-describedby', 'why');
    await user.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('passes the other attributes, a class and the ref on', () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button ref={ref} aria-label="Download PNG" tabIndex={-1} className="wide">
        PNG
      </Button>,
    );
    const button = screen.getByRole('button', { name: 'Download PNG' });
    expect(ref.current).toBe(button);
    expect(button).toHaveAttribute('tabindex', '-1');
    expect(button).toHaveClass('wide', 'plain');
  });
});
