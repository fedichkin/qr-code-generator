import { describe, expect, it } from 'vitest';
import {
  DEFAULT_STYLE,
  DOT_SHAPES,
  isDotShape,
  isHexColor,
  type DotShape,
  type HexColor,
  type StyleSettings,
} from './index';

describe('isHexColor', () => {
  it.each(['#000000', '#ffffff', '#A1b2C3'])('accepts the #rrggbb color %s', (value) => {
    expect(isHexColor(value)).toBe(true);
  });

  it.each(['#abc', 'red', 'rgb(0,0,0)', '#0000000', '', '000000', '#gggggg'])(
    'rejects %j, which is not #rrggbb',
    (value) => {
      expect(isHexColor(value)).toBe(false);
    },
  );

  it.each(['#000000" onload="x', '#000000;', ' #000000', '#000000\n', '#000000 '])(
    'rejects the injection-carrying string %j',
    (value) => {
      expect(isHexColor(value)).toBe(false);
    },
  );
});

describe('DEFAULT_STYLE', () => {
  it('holds the ADR-0007 defaults: square modules, dark on light', () => {
    expect(DEFAULT_STYLE).toEqual({
      moduleColor: '#000000',
      backgroundColor: '#ffffff',
      dotShape: 'square',
      eyeFrameShape: 'square',
      eyePupilShape: 'square',
      eyePupilColor: null,
    });
  });

  it('only carries colors that pass isHexColor', () => {
    expect(isHexColor(DEFAULT_STYLE.moduleColor)).toBe(true);
    expect(isHexColor(DEFAULT_STYLE.backgroundColor)).toBe(true);
  });

  it('does not let a plain string stand in for a HexColor', () => {
    // @ts-expect-error — a raw string literal is not a branded HexColor
    const color: HexColor = '#123456';
    const style: StyleSettings = { ...DEFAULT_STYLE };

    expect(color).toBe('#123456');
    expect(style.eyePupilColor).toBeNull();
  });
});

describe('DOT_SHAPES', () => {
  it('lists the shape set in UI order: square, rounded square, circle', () => {
    expect(DOT_SHAPES).toEqual(['square', 'rounded', 'circle']);
  });

  it('starts with the default shape', () => {
    expect(DOT_SHAPES[0]).toBe(DEFAULT_STYLE.dotShape);
  });
});

describe('isDotShape', () => {
  it.each(['square', 'rounded', 'circle'])('accepts the shape %s from the set', (value) => {
    expect(isDotShape(value)).toBe(true);
  });

  it.each(['', 'Square', 'diamond', 'CIRCLE', ' circle', 'circle '])(
    'rejects %j, which is outside the set',
    (value) => {
      expect(isDotShape(value)).toBe(false);
    },
  );

  it.each(['circle" onload="', 'square"/><script>', 'rounded;'])(
    'rejects the injection-carrying string %j',
    (value) => {
      expect(isDotShape(value)).toBe(false);
    },
  );

  it('narrows a checked string to DotShape', () => {
    const value: string = 'circle';
    const shape: DotShape | null = isDotShape(value) ? value : null;

    expect(shape).toBe('circle');
  });
});
