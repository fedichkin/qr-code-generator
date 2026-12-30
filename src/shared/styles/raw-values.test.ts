/// <reference types="node" />
import { globSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { rawValues } from '@/test/raw-values';

/*
 * c3-redesign ADR-0004 «Сканер прямих значень», spec §6 «Токени»: no color, font, spacing or radius
 * is written into a stylesheet; it comes from src/shared/styles/tokens.css.
 */

const STYLESHEETS = globSync('src/**/*.css').filter((file) => !/\b(tokens|fonts)\.css$/.test(file));

describe('raw values in stylesheets', () => {
  it('scans global.css and the CSS Modules', () => {
    expect(STYLESHEETS).toContain('src/shared/styles/global.css');
    expect(STYLESHEETS.filter((file) => file.endsWith('.module.css')).length).toBeGreaterThan(5);
  });

  it.each(STYLESHEETS)('%s takes every design value from a token', (file) => {
    expect(rawValues(readFileSync(file, 'utf8')).map((found) => `${file}:${found}`)).toEqual([]);
  });
});

describe('v1 tokens', () => {
  it('are gone: nothing in src defines or reads a --v1-* variable (ADR-0004)', () => {
    const files = globSync('src/**/*.{css,ts,tsx}').filter((file) => !file.includes('.test.'));
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((file) => /--v1-/.test(readFileSync(file, 'utf8')))).toEqual([]);
  });
});

describe('rawValues', () => {
  it.each([
    ['color: #fff'],
    ['background-color: #22252bcc'],
    ['border: 1px solid rgb(0 0 0 / 0.5)'],
    ['box-shadow: 0 1px 2px hsl(0 0% 0%)'],
    ['fill: white'],
    ['--ring: tomato'],
    ['font-family: Arial'],
    ['font: 700 16px/1.5 Onest'],
    ['padding: 12px'],
    ['padding: var(--space-8) 12px'],
    ['margin-inline-start: -4px'],
    ['gap: 1rem'],
    ['inset: 4px 0 auto'],
    ['top: calc(2 * 4px)'],
    ['border-radius: 8px'],
    ['border-top-left-radius: 0.5rem'],
    ['font-size: 15px'],
    ['font-weight: 700'],
    ['font-weight: bold'],
    ['line-height: 1'],
    ['letter-spacing: -0.02em'],
    ['scroll-padding: 8px'],
    ['scroll-padding-top: 8px'],
    ['scroll-margin-block-start: 1rem'],
    ['padding: var(--space-8, 12px)'],
    ['padding: calc(var(--space-8, 12px) + var(--space-4))'],
    ['color: var(--ink, #22252b)'],
    ['background-color: var(--surface, var(--other, white))'],
    ['font-weight: var(--weight-bold, 700)'],
    ['padding: calc(var(--space-8) + 12px)'],
    ['margin-top: calc(-1 * (var(--space-8) + 0.5rem))'],
    ['gap: max(var(--space-8), 3px)'],
    ['padding: var(--a, var(--b, 12px))'],
    ['padding: var(--a, calc(var(--b) + 12px))'],
    ['--gap: 12px'],
    ['--gap: var(--space-8, 1rem)'],
    ['padding: calc(12 * 1px)'],
    ['padding: calc(var(--space-8) + 2px * 6)'],
    ['padding: 12px !important'],
    ['padding: env(safe-area-inset-top, 12px)'],
  ])('finds %s', (declaration) => {
    expect(rawValues(`.a {\n  ${declaration};\n}\n`)).toEqual([`2: ${declaration}`]);
  });

  it.each([
    ['a nested rule', '&:hover {\n    color: var(--ink);\n  }'],
    ['a nested media query', '@media (width > 1px) {\n    gap: 0;\n  }'],
  ])('finds a declaration after %s (review H6)', (_, block) => {
    expect(rawValues(`.a {\n  ${block}\n  padding: 12px;\n  color: #fff;\n}\n`)).toEqual([
      '5: padding: 12px',
      '6: color: #fff',
    ]);
  });

  it.each([
    ['padding: 0 auto'],
    ['margin: 0 var(--space-8)'],
    ['top: calc(-1 * (var(--space-8) + 2px))'],
    ['inset: 30% 0'],
    ['border-radius: var(--radius-pill)'],
    ['border: 1px solid currentColor'],
    ['background-color: transparent'],
    ['color: inherit'],
    ['font: inherit'],
    ['font: var(--text-title)'],
    ['box-shadow: inset 0 0 0 2px var(--ink)'],
    ['grid-area: preview'],
    ["grid-template-areas: 'red' 'tan'"],
    ['width: 44px'],
    ['color: var(--ink) /* #fff */'],
    ['line-height: normal'],
    ['letter-spacing: 0'],
    ['font-weight: var(--weight-bold)'],
    ['padding: var(--room, 0px)'],
    ['scroll-padding-top: calc(var(--space-8) + var(--bar-warning-height, 0px))'],
    ['color: var(--ring, var(--ink))'],
    ['width: var(--size, 44px)'],
    // What a border takes, given back by the padding: not a spacing of the design.
    ['padding: 0 calc(var(--space-14) - 1px)'],
    ['max-width: calc(var(--content-max) + 2 * var(--space-16))'],
    ['padding-left: calc(3 * var(--control-md) + var(--space-12))'],
    ['padding: calc(var(--space-48) + var(--scroll-anchor-room, 0px))'],
    ['--gap: var(--space-8)'],
    ['--ratio: 1.5'],
    ['padding: var(--space-8) !important'],
    ['margin: 0 !important'],
    ['font: var(--text-title) !important'],
    ['padding: env(safe-area-inset-top)'],
    ['padding: max(var(--space-8), env(safe-area-inset-top, 0px))'],
  ])('allows %s', (declaration) => {
    expect(
      rawValues(`@media (width < 48rem) {\n  .a:hover {\n    ${declaration};\n  }\n}\n`),
    ).toEqual([]);
  });
});
