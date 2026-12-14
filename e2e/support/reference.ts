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
