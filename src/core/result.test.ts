import { describe, expect, it } from 'vitest';
import { err, ok, type Result } from './result';

describe('Result', () => {
  it('wraps a success value', () => {
    const result: Result<number> = ok(42);

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toBe(42);
    }
  });

  it('wraps an expected error with code and message', () => {
    const result: Result<number> = err({ code: 'EMPTY_INPUT', message: 'Input is empty' });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toEqual({ code: 'EMPTY_INPUT', message: 'Input is empty' });
    }
  });
});
