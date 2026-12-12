/**
 * Dot geometry (feature dot-shape, ADR-0001 / ADR-0003), in module units. Every figure stays inside
 * its own cell, so the centre of each module keeps its colour by construction. The geometry the
 * phone scans were made with must not change without new scans (spec AC-05).
 */
import type { DotShape } from '../style';

export function assertNever(value: never): never {
  throw new Error(`Unhandled shape: ${String(value)}`);
}

/** Circle of diameter 1 centred in the cell (x, y): two half-circle arcs. */
function circle(x: number, y: number): string {
  return `M${x} ${y + 0.5}a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0z`;
}

/** The whole cell (x, y) with a corner radius of 0.25. */
function rounded(x: number, y: number): string {
  return (
    `M${x + 0.25} ${y}h.5a.25 .25 0 0 1 .25 .25v.5a.25 .25 0 0 1 -.25 .25` +
    `h-.5a.25 .25 0 0 1 -.25 -.25v-.5a.25 .25 0 0 1 .25 -.25z`
  );
}

function perModule(figure: (x: number, y: number) => string, x: number, y: number, width: number) {
  let d = '';
  for (let i = 0; i < width; i++) d += figure(x + i, y);
  return d;
}

/**
 * A horizontal run of `width` dark modules starting at (x, y), in SVG path syntax. The square keeps
 * one strip per run, as before the step; other shapes draw one separate subpath per module.
 */
export function dotRun(shape: DotShape, x: number, y: number, width: number): string {
  switch (shape) {
    case 'square':
      return `M${x} ${y}h${width}v1h-${width}z`;
    case 'rounded':
      return perModule(rounded, x, y, width);
    case 'circle':
      return perModule(circle, x, y, width);
    default:
      return assertNever(shape);
  }
}
