/**
 * The only module that imports `uqr` (ADR-0001). Content is always handed over as UTF-8 bytes:
 * byte mode, ECC M, versions 1–40, no ECI, no ECC boost (ADR-0002).
 */
import { encode, QrCodeDataType } from 'uqr';
import { err, ok, type CoreError, type Result } from '../result';

/** Largest UTF-8 payload that fits a version-40 code at ECC M in byte mode (ADR-0002). */
export const MAX_CONTENT_BYTES = 2331;

export type ModuleType = 'data' | 'finder' | 'timing' | 'alignment' | 'function';

/** Our own matrix type, so no other module depends on `uqr`. No quiet zone — `renderSvg` adds it. */
export interface QrCode {
  readonly version: number;
  /** Width and height in modules. */
  readonly size: number;
  /** `true` = dark module. Indexed `[row][column]`. */
  readonly modules: readonly (readonly boolean[])[];
  readonly types: readonly (readonly ModuleType[])[];
}

export interface TooLongError extends CoreError {
  readonly code: 'too-long';
}

export type EncodeError = TooLongError;

/** Blank = only whitespace (glossary). Blank content shows the demo code; it is not an error. */
export function isBlankContent(content: string): boolean {
  return content.trim() === '';
}

const TOO_LONG: TooLongError = {
  code: 'too-long',
  message: `Content exceeds ${MAX_CONTENT_BYTES} UTF-8 bytes`,
};

const MODULE_TYPES: Record<QrCodeDataType, ModuleType> = {
  [QrCodeDataType.Border]: 'function',
  [QrCodeDataType.Data]: 'data',
  [QrCodeDataType.Function]: 'function',
  [QrCodeDataType.Position]: 'finder',
  [QrCodeDataType.Timing]: 'timing',
  [QrCodeDataType.Alignment]: 'alignment',
};

export function encodeContent(content: string): Result<QrCode, EncodeError> {
  // A UTF-16 unit is at least one UTF-8 byte, so this rejects huge pastes without encoding them.
  if (content.length > MAX_CONTENT_BYTES) {
    return err(TOO_LONG);
  }
  const bytes = new TextEncoder().encode(content);
  if (bytes.length > MAX_CONTENT_BYTES) {
    return err(TOO_LONG);
  }

  const result = encode(Array.from(bytes), {
    ecc: 'M',
    minVersion: 1,
    maxVersion: 40,
    boostEcc: false,
    border: 0,
  });

  return ok({
    version: result.version,
    size: result.size,
    modules: result.data,
    types: result.types.map((row) => row.map((type) => MODULE_TYPES[type])),
  });
}
