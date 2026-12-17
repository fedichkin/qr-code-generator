import { describe, expect, it } from 'vitest';
import { READABILITY_THRESHOLD } from './threshold';

/** The page threshold before the scan ladder has set one (spec AC-10, sad.md §8). */
const DEFAULT_THRESHOLD = 4;

/** The threshold the changelog records as `Threshold: N:1`, or `null` when there is no such line. */
function thresholdFromChangelog(text: string | undefined): number | null {
  const match = /^\s*(?:[-*]\s*)?\**Threshold:?\**:?\s*(\d+(?:[.,]\d+)?)\s*:\s*1\b/im.exec(
    text ?? '',
  );
  return match?.[1] ? Number(match[1].replace(',', '.')) : null;
}

// Read at build time: a missing changelog yields an empty record, not an error.
const changelogs = import.meta.glob<string>('/docs/features/readability-warning/changelog.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const changelog = Object.values(changelogs)[0];

describe('thresholdFromChangelog', () => {
  it('reads N from a `Threshold: N:1` line', () => {
    expect(thresholdFromChangelog('# Changelog\n\nThreshold: 4.5:1\n')).toBe(4.5);
    expect(thresholdFromChangelog('Threshold: 3:1')).toBe(3);
  });

  it('gives null when there is no changelog or no threshold line', () => {
    expect(thresholdFromChangelog(undefined)).toBeNull();
    expect(
      thresholdFromChangelog('# Changelog\n\n| Step | Contrast |\n| 4 | 4.02:1 |\n'),
    ).toBeNull();
  });
});

describe('READABILITY_THRESHOLD (AC-10)', () => {
  const expected = thresholdFromChangelog(changelog) ?? DEFAULT_THRESHOLD;

  it('equals the threshold recorded in changelog.md (4 until the scan ladder sets one)', () => {
    expect(READABILITY_THRESHOLD).toBe(expected);
  });

  it('lies within 3–5:1', () => {
    expect(expected).toBeGreaterThanOrEqual(3);
    expect(expected).toBeLessThanOrEqual(5);
    expect(READABILITY_THRESHOLD).toBeGreaterThanOrEqual(3);
    expect(READABILITY_THRESHOLD).toBeLessThanOrEqual(5);
  });
});
