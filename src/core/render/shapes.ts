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
 * A `size`×`size` square at (x, y) with corner radius `r`, wound clockwise (`sweep` 1) or
 * counter-clockwise (`sweep` 0) so an inner contour can cut a hole under the nonzero fill rule.
 */
function roundedSquare(x: number, y: number, size: number, r: number, sweep: 0 | 1): string {
  const side = size - 2 * r;
  const arc = (dx: number, dy: number) => `a${r} ${r} 0 0 ${sweep} ${dx} ${dy}`;
  return sweep === 1
    ? `M${x + r} ${y}h${side}${arc(r, r)}v${side}${arc(-r, r)}h${-side}${arc(-r, -r)}v${-side}${arc(r, -r)}z`
    : `M${x + r} ${y}${arc(-r, r)}v${side}${arc(r, r)}h${side}${arc(r, -r)}v${-side}${arc(-r, -r)}z`;
}

/** A circle of radius `r` centred at (cx, cy), as two half-circle arcs in the given direction. */
function circleAround(cx: number, cy: number, r: number, sweep: 0 | 1): string {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 ${sweep} ${2 * r} 0a${r} ${r} 0 1 ${sweep} ${-2 * r} 0z`;
}

/**
 * The frame of a corner eye whose top-left cell is (x, y), drawn as one whole figure (ADR-0002):
 * a ring one module thick inside the 7×7 eye. The inner contour is wound against the outer one, so
 * the nonzero fill rule leaves the inside empty. A square frame keeps whole coordinates (crisp);
 * a rounded one has corner radii 1.75 / 0.75, a circle one diameters 7 / 5 (eye-style sad §8).
 */
export function eyeFrame(shape: EyeFrameShape, x: number, y: number): string {
  switch (shape) {
    case 'square':
      return `M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5z`;
    case 'rounded':
      return roundedSquare(x, y, 7, 1.75, 1) + roundedSquare(x + 1, y + 1, 5, 0.75, 0);
    case 'circle':
      return circleAround(x + 3.5, y + 3.5, 3.5, 1) + circleAround(x + 3.5, y + 3.5, 2.5, 0);
    default:
      return assertNever(shape);
  }
}

/**
 * The 3×3 pupil in the centre of the corner eye whose top-left cell is (x, y) (ADR-0002): a square,
 * a rounded square with corner radius 0.75, or a circle of diameter 3.
 */
export function eyePupil(shape: EyePupilShape, x: number, y: number): string {
  switch (shape) {
    case 'square':
      return `M${x + 2} ${y + 2}h3v3h-3z`;
    case 'rounded':
      return roundedSquare(x + 2, y + 2, 3, 0.75, 1);
    case 'circle':
      return circleAround(x + 3.5, y + 3.5, 1.5, 1);
    default:
      return assertNever(shape);
  }
}
