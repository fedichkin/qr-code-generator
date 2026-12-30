import { describe, expect, it } from 'vitest';
import { DEFAULT_STYLE, DOT_SHAPES } from '@/core/style';
import { dotShapeName } from './index';

describe('dotShapeName (c3-redesign AC-03)', () => {
  it('names the applied dot shape for the accordion summary', () => {
    expect(dotShapeName(DEFAULT_STYLE)).toBe('Square');
    expect(DOT_SHAPES.map((dotShape) => dotShapeName({ ...DEFAULT_STYLE, dotShape }))).toEqual([
      'Square',
      'Rounded',
      'Circle',
    ]);
  });
});
