/**
 * Expected failures in core are returned, never thrown (architecture map §Conventions → Error handling).
 */
export interface CoreError {
  readonly code: string;
  readonly message: string;
}

export type Result<T, E extends CoreError = CoreError> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E };

export function ok<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

export function err<E extends CoreError>(error: E): Result<never, E> {
  return { ok: false, error };
}
