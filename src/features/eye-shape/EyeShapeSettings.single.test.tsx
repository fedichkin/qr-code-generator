import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_STYLE } from '@/core/style';

/*
 * screens.md SCR-01 «Набір форм»: a group left with only «Square» after failed scans (AC-09) is not
 * rendered; the section keeps its heading and the other group.
 */
vi.mock('@/core/style', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/core/style')>();
  return { ...actual, EYE_PUPIL_SHAPES: Object.freeze(['square'] as const) };
});

describe('EyeShapeSettings with a one-option set', () => {
  it('renders no group for a set with a single shape, and keeps the section and the other group', async () => {
    const { EyeShapeSettings } = await import('./index');
    render(<EyeShapeSettings style={DEFAULT_STYLE} onStyleChange={vi.fn()} />);

    expect(screen.getByRole('heading', { level: 2, name: 'Corner eyes' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Frame shape' })).toBeInTheDocument();
    expect(screen.queryByRole('group', { name: 'Pupil shape' })).toBeNull();
    expect(screen.getAllByRole('radio')).toHaveLength(3);
  });
});
