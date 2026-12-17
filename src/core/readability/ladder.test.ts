import { describe, expect, it } from 'vitest';
import { DEFAULT_STYLE, type HexColor } from '@/core/style';
import { contrastRatio } from './contrast';
import { assessReadability } from './rule';
import { READABILITY_THRESHOLD } from './threshold';

/*
 * readability-warning AC-10, spec §8 q.1: the scan ladder in the changelog. Every pair is checked
 * against its nominal contrast (±0.1), and the contrast written in the table against the computed
 * one (to hundredths), before anyone scans it.
 */

const changelogs = import.meta.glob<string>('/docs/features/readability-warning/changelog.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});
const changelog = Object.values(changelogs)[0] ?? '';

interface LadderRow {
  readonly label: string;
  readonly modules: HexColor;
  readonly background: HexColor;
  readonly pupil: HexColor | null;
  readonly written: number;
}

const HEX = '(#[0-9a-f]{6})';
const ROW = new RegExp(
  `^\\|\\s*([^|]+?)\\s*\\|\\s*\`?${HEX}\`?\\s*\\|\\s*\`?${HEX}\`?\\s*\\|\\s*(?:\`?${HEX}\`?|—)\\s*\\|\\s*(\\d+[.,]\\d{2})\\s*\\|`,
  'i',
);

/** The rows of the «Сходинка контрасту» pair table. */
function ladderRows(text: string): LadderRow[] {
  const section = text.split(/^## /m).find((part) => part.startsWith('Сходинка контрасту')) ?? '';
  return section
    .split('\n')
    .map((line) => ROW.exec(line))
    .filter((match): match is RegExpExecArray => match !== null)
    .map(([, label, modules, background, pupil, written]) => ({
      label: label!,
      modules: modules!.toLowerCase() as HexColor,
      background: background!.toLowerCase() as HexColor,
      pupil: (pupil?.toLowerCase() ?? null) as HexColor | null,
      written: Number(written!.replace(',', '.')),
    }));
}

const rows = ladderRows(changelog);
const NOMINALS = [1.5, 2, 2.5, 3, 3.5, 4, 4.5];
const steps = rows.filter((row) => /^\d+([.,]\d+)?$/.test(row.label));
const inversion = rows.find((row) => /інверсія/i.test(row.label));
const pastelPupil = rows.find((row) => /зіниця/i.test(row.label));

describe('the contrast ladder in changelog.md (AC-10)', () => {
  it('has 9 pairs: 7 steps, the inversion and the pastel pupil', () => {
    expect(steps.map((row) => Number(row.label.replace(',', '.')))).toEqual(NOMINALS);
    expect(inversion).toBeDefined();
    expect(pastelPupil).toBeDefined();
    expect(rows).toHaveLength(9);
  });

  it('keeps one background and one module hue: only the lightness changes', () => {
    expect(new Set(steps.map((row) => row.background))).toEqual(new Set(['#fff6dc']));
    const hues = steps.map(({ modules }) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(modules.slice(i, i + 2), 16));
      const max = Math.max(r!, g!, b!);
      const min = Math.min(r!, g!, b!);
      const d = max - min;
      const h = max === r ? ((g! - b!) / d) % 6 : max === g ? (b! - r!) / d + 2 : (r! - g!) / d + 4;
      return (h * 60 + 360) % 360;
    });
    for (const hue of hues) expect(Math.abs(hue - hues[0]!)).toBeLessThanOrEqual(3);
  });

  it.each(NOMINALS)('step %s:1 is within ±0.1 and written to hundredths', (nominal) => {
    const row = steps.find((r) => Number(r.label.replace(',', '.')) === nominal)!;
    const ratio = contrastRatio(row.modules, row.background);
    expect(
      Math.abs(ratio - nominal),
      `${row.modules} on ${row.background}: ${ratio}`,
    ).toBeLessThanOrEqual(0.1);
    expect(row.written).toBe(Math.round(ratio * 100) / 100);
    expect(row.pupil).toBeNull();
  });

  it('the inversion is white modules on black, 21:1', () => {
    expect(inversion).toMatchObject({ modules: '#ffffff', background: '#000000', pupil: null });
    expect(inversion!.written).toBe(21);
  });

  it('the pastel pupil has 1.5:1 (±0.1) to white, with black modules', () => {
    expect(pastelPupil).toMatchObject({ modules: '#000000', background: '#ffffff' });
    const ratio = contrastRatio(pastelPupil!.pupil!, pastelPupil!.background);
    expect(Math.abs(ratio - 1.5)).toBeLessThanOrEqual(0.1);
    expect(pastelPupil!.written).toBe(Math.round(ratio * 100) / 100);
  });
});

/*
 * AC-10's Then: with the final threshold, every ladder step below it draws the module-contrast
 * warning, and the inversion and the pastel pupil are warned whatever the scans show. The test
 * reads READABILITY_THRESHOLD, so it keeps holding after the scans move the threshold.
 */
describe('ladder steps below the final threshold are warned (AC-10)', () => {
  const kinds = (row: LadderRow) =>
    assessReadability(
      {
        ...DEFAULT_STYLE,
        moduleColor: row.modules,
        backgroundColor: row.background,
        eyePupilColor: row.pupil,
      },
      READABILITY_THRESHOLD,
    ).map((reason) => reason.kind);

  it.each(NOMINALS)('step %s:1 is warned exactly when it lies below the threshold', (nominal) => {
    const row = steps.find((r) => Number(r.label.replace(',', '.')) === nominal)!;
    if (nominal < READABILITY_THRESHOLD) {
      expect(kinds(row)).toEqual(['module-contrast']);
    } else if (nominal >= READABILITY_THRESHOLD + 0.5) {
      expect(kinds(row)).toEqual([]);
    } else {
      // Within ±0.1 of the threshold the computed contrast decides; no other reason is possible.
      expect(kinds(row)).toEqual(
        contrastRatio(row.modules, row.background) < READABILITY_THRESHOLD
          ? ['module-contrast']
          : [],
      );
    }
  });

  it('warns at least one step below the threshold', () => {
    expect(NOMINALS.filter((nominal) => nominal < READABILITY_THRESHOLD).length).toBeGreaterThan(0);
  });

  it('warns the inversion with the inversion reason alone', () => {
    expect(kinds(inversion!)).toEqual(['inversion']);
  });

  it('warns the pastel pupil with low pupil contrast', () => {
    expect(kinds(pastelPupil!)).toEqual(['pupil-contrast']);
  });
});
