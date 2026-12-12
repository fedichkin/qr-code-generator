/**
 * Dot geometry (feature dot-shape, ADR-0001 / ADR-0003), in module units. Every figure stays inside
 * its own cell, so the centre of each module keeps its colour by construction. The geometry the
 * phone scans were made with must not change without new scans (spec AC-05).
 */
import type { DotShape, EyeFrameShape, EyePupilShape } from '../style';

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

/**
 * The frame of a corner eye whose top-left cell is (x, y), drawn as one whole figure (ADR-0002).
 * A square frame is the 7×7 outer square plus the 5×5 inner square wound the other way, so the
 * nonzero fill rule leaves the inside empty. Whole coordinates keep it crisp.
 */
export function eyeFrame(shape: EyeFrameShape, x: number, y: number): string {
  switch (shape) {
    case 'square':
      return `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z`;
    default:
      return assertNever(shape);
  }
}

/** The 3×3 pupil in the centre of the corner eye whose top-left cell is (x, y) (ADR-0002). */
export function eyePupil(shape: EyePupilShape, x: number, y: number): string {
  switch (shape) {
    case 'square':
      return `M${x + 2} ${y + 2}h3v3h-3z`;
    default:
      return assertNever(shape);
  }
}
