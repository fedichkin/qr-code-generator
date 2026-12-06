import * as uqr from 'uqr';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { encodeContent, isBlankContent, MAX_CONTENT_BYTES, type QrCode } from './index';

vi.mock('uqr', { spy: true });

const UQR_OPTIONS = {
  ecc: 'M',
  minVersion: 1,
  maxVersion: 17,
  boostEcc: false,
  border: 0,
} as const;
const utf8 = (text: string) => new TextEncoder().encode(text);

function encodeOk(content: string): QrCode {
  const result = encodeContent(content);
  if (!result.ok) {
    throw new Error(`expected ok, got ${result.error.code}`);
  }
  return result.value;
}

afterEach(() => {
  vi.mocked(uqr.encode).mockClear();
});

describe('MAX_CONTENT_BYTES', () => {
  it('is 504 UTF-8 bytes (ECC M, versions 1–17, ADR-0009)', () => {
    expect(MAX_CONTENT_BYTES).toBe(504);
  });

  it('(a) matches what uqr itself can hold: 504 bytes encode, 505 bytes throw', () => {
    const fits = Array.from(utf8('a'.repeat(504)));
    const overflows = Array.from(utf8('a'.repeat(505)));

    expect(uqr.encode(fits, UQR_OPTIONS).version).toBe(17);
    expect(() => uqr.encode(overflows, UQR_OPTIONS)).toThrow();
  });
});

describe('encodeContent — the length limit', () => {
  it('(b) returns ok for exactly 504 bytes', () => {
    const code = encodeOk('a'.repeat(504));

    expect(code.version).toBe(17);
    expect(code.size).toBe(85);
  });

  it('(b) returns too-long for 505 bytes without calling uqr', () => {
    const result = encodeContent('a'.repeat(505));

    expect(result).toEqual({
      ok: false,
      error: { code: 'too-long', message: expect.any(String) },
    });
    expect(uqr.encode).not.toHaveBeenCalled();
  });

  it('counts UTF-8 bytes, not UTF-16 units: 253 Cyrillic letters (506 bytes) are too long', () => {
    const content = 'ж'.repeat(253);
    expect(content.length).toBeLessThanOrEqual(MAX_CONTENT_BYTES);

    const result = encodeContent(content);

    expect(result.ok).toBe(false);
    expect(uqr.encode).not.toHaveBeenCalled();
  });

  it('accepts 252 Cyrillic letters (504 bytes)', () => {
    expect(encodeContent('ж'.repeat(252)).ok).toBe(true);
  });

  it('turns an exception from uqr into too-long instead of throwing (ADR-0001, review F19)', () => {
    vi.mocked(uqr.encode).mockImplementationOnce(() => {
      throw new Error('Data too long');
    });

    let result: ReturnType<typeof encodeContent> | undefined;
    expect(() => {
      result = encodeContent('hello');
    }).not.toThrow();
    expect(result).toEqual({
      ok: false,
      error: { code: 'too-long', message: expect.any(String) },
    });
  });

  it('rejects a 1 MB paste by string length alone, without TextEncoder or uqr', () => {
    const encodeSpy = vi.spyOn(TextEncoder.prototype, 'encode');

    const result = encodeContent('x'.repeat(1024 * 1024));

    expect(result.ok).toBe(false);
    expect(encodeSpy).not.toHaveBeenCalled();
    expect(uqr.encode).not.toHaveBeenCalled();
    encodeSpy.mockRestore();
  });
});

describe('encodeContent — exactly what was typed (AC-09)', () => {
  it.each([
    ['Cyrillic, emoji and a trailing space', 'Привіт, світ 👋 '],
    ['a line feed', 'a\nb'],
    ['a decomposed accent that must not be normalized', 'é'],
    ['leading and trailing whitespace', '  hi\t\n'],
  ])('hands uqr the raw UTF-8 bytes for %s', (_label, content) => {
    encodeOk(content);

    expect(uqr.encode).toHaveBeenCalledTimes(1);
    const [data, options] = vi.mocked(uqr.encode).mock.calls[0]!;
    expect(data).toEqual(Array.from(utf8(content)));
    expect(options).toMatchObject(UQR_OPTIONS);
  });

  it('does not throw on a lone surrogate — it is encoded as U+FFFD bytes', () => {
    expect(() => encodeContent('\uD800')).not.toThrow();

    const [data] = vi.mocked(uqr.encode).mock.calls[0]!;
    expect(data).toEqual([0xef, 0xbf, 0xbd]);
  });

  it('is deterministic: the same content gives the same matrix', () => {
    expect(encodeOk('https://example.com')).toEqual(encodeOk('https://example.com'));
  });
});

describe('encodeContent — the QrCode shape', () => {
  it('returns a borderless square matrix of the smallest version', () => {
    const code = encodeOk('hello');

    expect(code.version).toBe(1);
    expect(code.size).toBe(21);
    expect(code.modules).toHaveLength(21);
    expect(code.modules.every((row) => row.length === 21)).toBe(true);
    expect(code.types).toHaveLength(21);
  });

  it('marks the finder patterns: the top-left 7×7 corner is a finder, its corner module dark', () => {
    const code = encodeOk('hello');

    expect(code.modules[0]![0]).toBe(true);
    expect(code.types[0]![0]).toBe('finder');
    expect(code.types[6]![6]).toBe('finder');
    expect(code.types[0]![20]).toBe('finder');
    expect(code.types[20]![0]).toBe('finder');
  });

  it('labels every module with one of its own module types', () => {
    const code = encodeOk('hello');
    const kinds = new Set(code.types.flat());

    expect(
      [...kinds].every((k) => ['data', 'finder', 'timing', 'alignment', 'function'].includes(k)),
    ).toBe(true);
    expect(kinds.has('data')).toBe(true);
    expect(kinds.has('timing')).toBe(true);
  });
});

describe('isBlankContent', () => {
  it.each(['', ' ', '   \n\t', '\r\n'])('treats %j as blank', (content) => {
    expect(isBlankContent(content)).toBe(true);
  });

  it.each(['a', ' a ', '👋'])('treats %j as content', (content) => {
    expect(isBlankContent(content)).toBe(false);
  });
});
