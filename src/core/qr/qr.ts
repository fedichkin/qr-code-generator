/**
 * The only module that imports `uqr` (ADR-0001). Content is always handed over as UTF-8 bytes:
 * byte mode, ECC M, versions 1–17, no ECI, no ECC boost (ADR-0002, version cap: ADR-0009).
 */
import { encode, QrCodeDataType } from 'uqr';
import { err, ok, type CoreError, type Result } from '../result';

/**
 * Highest version allowed: above it the code no longer decodes reliably from the 14rem phone
 * preview (ADR-0009).
 */
const MAX_VERSION = 17;

/** Largest UTF-8 payload that fits a version-17 code at ECC M in byte mode (ADR-0009). */
export const MAX_CONTENT_BYTES = 504;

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

  let result: ReturnType<typeof encode>;
  try {
    result = encode(Array.from(bytes), {
      ecc: 'M',
      minVersion: 1,
      maxVersion: MAX_VERSION,
      boostEcc: false,
      border: 0,
    });
  } catch {
    // uqr throws when the data does not fit `maxVersion`. The byte check above should make that
    // unreachable, but if the two limits ever drift apart the page must not crash (ADR-0001).
    return err(TOO_LONG);
  }

  return ok({
    version: result.version,
    size: result.size,
    modules: result.data,
    types: result.types.map((row) => row.map((type) => MODULE_TYPES[type])),
  });
}
