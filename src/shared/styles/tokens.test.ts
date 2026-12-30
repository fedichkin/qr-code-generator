import { describe, expect, it } from 'vitest';
import { BACKGROUND_SWATCHES, MODULE_SWATCHES } from '@/core/colors';
import { contrastRatio } from '@/test/contrast';
import json from '../../../docs/v2.0/qr-design-system/tokens.json?raw';
import css from './tokens.css?raw';

/*
 * c3-redesign ADR-0004: every C3 token has exactly one variable in tokens.css, with the C3 name and
 * value. The canon is docs/v2.0/qr-design-system/tokens.json.
 */

interface Token {
  readonly name: string;
  readonly value: string;
}
interface TextStyle {
  readonly name: string;
  readonly fontSize: string;
  readonly lineHeight: number;
  readonly fontWeight: number;
}
const c3 = JSON.parse(json) as {
  color: { tokens: Token[] };
  spacing: { tokens: Token[] };
  radius: { tokens: Token[] };
  shadow: { tokens: Token[] };
  size: { tokens: Token[] };
  type: {
    families: Record<string, string>;
    groups: { family: string; styles: TextStyle[] }[];
  };
};

/**
 * Values that differ from C3 on purpose, each written down in docs/design-system.md §Token source,
 * «Відхилення від C3».
 */
const DEVIATIONS: Readonly<Record<string, string>> = {
  // C3's #fde3d6 gives 4.36:1 on --hero; spec §6 asks for 4.5:1.
  'hero-sub': '#ffe9df',
};

const normalize = (value: string) =>
  value
    .replace(/\{([\w-]+)\}/g, 'var(--$1)')
    .replace(/\s+/g, ' ')
    .trim();

const declarations = [
  ...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/--([\w-]+)\s*:\s*([^;]+);/g),
].map(([, name, value]) => ({ name: name!, value: normalize(value!) }));

function valuesOf(name: string): string[] {
  return declarations.filter((d) => d.name === name).map((d) => d.value);
}

/** The hex color a token resolves to, following `var(--…)`. */
function color(name: string): string {
  const [value] = valuesOf(name);
  if (!value) throw new Error(`--${name} is not defined in tokens.css`);
  const reference = /^var\(--([\w-]+)\)$/.exec(value);
  return reference ? color(reference[1]!) : value;
}

describe('contrastRatio', () => {
  it('gives 21:1 for black on white and 1:1 for a color on itself', () => {
    expect(contrastRatio('#000', '#fff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#fdf8f3', '#fdf8f3')).toBe(1);
  });
});

describe('C3 tokens (ADR-0004)', () => {
  const tokens: [string, string][] = [
    ...[c3.color, c3.spacing, c3.radius, c3.shadow, c3.size]
      .flatMap((group) => group.tokens)
      .filter(({ name }) => !name.startsWith('qr-') || name.startsWith('qr-disabled'))
      .map(({ name, value }): [string, string] => [name, normalize(value)]),
    ...Object.entries(c3.type.families).map(([name, value]): [string, string] => [
      `font-${name}`,
      normalize(value),
    ]),
  ];

  it.each(tokens)('--%s is declared once, with the C3 value', (name, value) => {
    expect(valuesOf(name)).toEqual([DEVIATIONS[name] ?? value]);
  });

  it.each(
    c3.type.groups.flatMap(({ family, styles }) => styles.map((style) => ({ ...style, family }))),
  )('--text-$name is the C3 text style as a font value', (style) => {
    expect(valuesOf(`text-${style.name}`)).toEqual([
      `${style.fontWeight} ${style.fontSize}/${style.lineHeight} var(--font-${style.family})`,
    ]);
  });

  it('every variable of tokens.css is declared once', () => {
    const names = declarations.map((d) => d.name);
    expect(names.filter((name, i) => names.indexOf(name) !== i)).toEqual([]);
  });

  it('every deviation names a C3 token', () => {
    const names = tokens.map(([name]) => name);
    expect(Object.keys(DEVIATIONS).filter((name) => !names.includes(name))).toEqual([]);
  });

  it('leaves the code palette in the core: qr-* equals the swatches, and is not a token', () => {
    const palette = c3.color.tokens.filter(
      ({ name }) => name.startsWith('qr-') && !name.startsWith('qr-disabled'),
    );
    expect(palette.map(({ name, value }) => [name, value])).toEqual(
      [...MODULE_SWATCHES, ...BACKGROUND_SWATCHES].map((swatch) => [
        `qr-${swatch.name.toLowerCase()}`,
        swatch.color,
      ]),
    );
    expect(palette.flatMap(({ name }) => valuesOf(name))).toEqual([]);
  });
});

function expectContrast(foreground: string, background: string, minimum: number) {
  const ratio = contrastRatio(color(foreground), color(background));
  expect(ratio, `--${foreground} on --${background}: ${ratio.toFixed(2)}:1`).toBeGreaterThanOrEqual(
    minimum,
  );
}

describe('text has at least 4.5:1 on its background (WCAG 1.4.3, spec §6 «Доступність»)', () => {
  it.each([
    ['ink', 'surface'],
    ['ink', 'surface-tint'],
    ['ink', 'chip'],
    ['label', 'surface'],
    ['muted', 'surface'],
    ['muted', 'surface-tint'],
    ['danger', 'surface'],
    ['on-ink', 'ink'],
    ['on-ink', 'accent'],
    ['on-ink', 'hero'],
    ['hero-sub', 'hero'],
    ['hero-alert', 'hero'],
    ['warning-ink', 'warning-bg'],
  ])('--%s on --%s', (foreground, background) => {
    expectContrast(foreground, background, 4.5);
  });
});

describe('controls and focus have at least 3:1 (WCAG 1.4.11)', () => {
  it.each([
    // Borders of swatches, shape pills and the color picker.
    ['border-dashed', 'surface'],
    // The two parts of a shape thumbnail (eye-style sad §8).
    ['ink', 'surface'],
    ['muted', 'surface'],
    // The focus ring: --focus-ring is --ink, and --on-ink on the hero.
    ['focus-ring', 'surface'],
    ['focus-ring', 'surface-tint'],
    ['focus-ring-on-hero', 'hero'],
    ['focus-halo', 'hero'],
  ])('--%s on --%s', (foreground, background) => {
    expectContrast(foreground, background, 3);
  });
});
