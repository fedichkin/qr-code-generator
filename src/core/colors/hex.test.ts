import { describe, expect, it } from 'vitest';
import { INVALID_HEX, parseHexColor } from './index';

describe('parseHexColor', () => {
  it.each([
    ['FF6B35', '#ff6b35'],
    ['#FF6B35', '#ff6b35'],
    ['ff6b35', '#ff6b35'],
    ['#ff6b35', '#ff6b35'],
    ['#f63', '#ff6633'],
    ['F63', '#ff6633'],
    ['#000', '#000000'],
  ])('accepts %j as %s', (text, expected) => {
    expect(parseHexColor(text)).toEqual({ ok: true, value: expected });
  });

  it.each([' #ff6b35 ', '\t#ff6b35\n', ' #ff6b35 ', '\r\n ff6b35  '])(
    'drops the leading and trailing whitespace of %j before checking the format',
    (text) => {
      expect(parseHexColor(text)).toEqual({ ok: true, value: '#ff6b35' });
    },
  );

  it.each([
    '#ff6b35ff',
    'orange',
    'rgb(255, 107, 53)',
    '#ff6b3',
    '##fff',
    '#ff 6b35',
    '#gggggg',
    '#ff6b',
    '#',
  ])('rejects %j with invalid-hex', (text) => {
    const result = parseHexColor(text);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe(INVALID_HEX);
  });

  it.each(['#fff" onload="', '#ffffff"/><script>', 'url(#x)', '#ffffff;', '＃ｆｆｆ', 'ｆｆｆ'])(
    'rejects the injection-carrying or full-width string %j with invalid-hex',
    (text) => {
      const result = parseHexColor(text);
      expect(result.ok).toBe(false);
      if (!result.ok) expect(result.error.code).toBe('invalid-hex');
    },
  );

  it.each(['', '   ', '\t\n'])('treats the empty-after-trim text %j as invalid-hex', (text) => {
    const result = parseHexColor(text);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe('invalid-hex');
  });

  it('only ever returns #rrggbb in lower case', () => {
    for (const text of ['ABC', '#AbCdEf', ' 0F0 ']) {
      const result = parseHexColor(text);
      expect(result.ok && /^#[0-9a-f]{6}$/.test(result.value)).toBe(true);
    }
  });
});
