import { describe, expect, it } from 'vitest';
import { DEFAULT_STYLE } from '@/core/style';
import { eyeShapeNames } from './index';

describe('eyeShapeNames (c3-redesign AC-03)', () => {
  it('names the applied frame and pupil shapes, in that order, for the accordion summary', () => {
    expect(eyeShapeNames(DEFAULT_STYLE)).toEqual(['Square', 'Square']);
    expect(
      eyeShapeNames({ ...DEFAULT_STYLE, eyeFrameShape: 'rounded', eyePupilShape: 'circle' }),
    ).toEqual(['Rounded', 'Circle']);
  });
});
