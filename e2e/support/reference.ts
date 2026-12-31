/**
 * The folder of square-eye reference PNGs for the OS the tests run on (e2e/fixtures/square-reference
 * README; eye-style spec AC-01: the PNG the pre-step build gives in the same browser on the same OS).
 * Chromium smooths circle edges a little differently on each OS, so every reader takes its
 * reference from here: `darwin/` locally, `linux/` in CI.
 */
export const SQUARE_REFERENCE = new URL(
  `../fixtures/square-reference/${process.platform}/`,
  import.meta.url,
);

/**
 * The files and the preview markup of the v1 build — the last one before the C3 redesign
 * (e2e/fixtures/v1-reference README; c3-redesign spec AC-09). One folder per OS, as above.
 */
export const V1_REFERENCE = new URL(
  `../fixtures/v1-reference/${process.platform}/`,
  import.meta.url,
);
