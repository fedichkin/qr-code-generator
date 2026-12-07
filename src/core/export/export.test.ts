import { describe, expect, it } from 'vitest';
import type { QrCode } from '@/core/qr';
import { EXPORT_FILE_NAMES, EXPORT_MIN_SIDE, exportScale } from './index';

/** Only `size` matters to the export rule; the matrix itself is irrelevant. */
function codeOfSize(size: number): QrCode {
  return { version: 1, size, modules: [], types: [] };
}

describe('exportScale', () => {
  it.each([
    [21, 29, 36, 1044],
    [33, 41, 25, 1025],
    [85, 93, 12, 1116],
  ])(
    'a %i-module matrix (n = %i with the quiet zone) gets %i px per module and a %i px side',
    (size, modules, pixelsPerModule, side) => {
      expect(exportScale(codeOfSize(size))).toEqual({ modules, pixelsPerModule, side });
    },
  );

  it('gives every version 1–17 the smallest integer-scale side of at least 1024 px', () => {
    for (let modules = 29; modules <= 93; modules++) {
      const scale = exportScale(codeOfSize(modules - 8));

      expect(scale.modules).toBe(modules);
      expect(scale.side).toBe(scale.pixelsPerModule * modules);
      expect(scale.side).toBeGreaterThanOrEqual(EXPORT_MIN_SIDE);
      expect(scale.side - modules).toBeLessThan(EXPORT_MIN_SIDE);
    }
  });
});

describe('export constants', () => {
  it('sets the minimum side to 1024 px', () => {
    expect(EXPORT_MIN_SIDE).toBe(1024);
  });

  it('uses fixed neutral file names that cannot be changed', () => {
    expect(EXPORT_FILE_NAMES).toEqual({ svg: 'qr-code.svg', png: 'qr-code.png' });
    expect(Object.isFrozen(EXPORT_FILE_NAMES)).toBe(true);
  });
});
