/**
 * Our own SVG renderer (project ADR-0002, feature ADR-0006). It takes only the matrix and the
 * style — never the visitor's content — so the markup holds nothing but numbers and #rrggbb colors.
 * Colors go in presentation attributes (`fill`), never `style=`, to stay inside the CSP (ADR-0008).
 */
import type { QrCode } from '../qr';
import type { EyePupilShape, HexColor, StyleSettings } from '../style';
import { assertNever, dotRun } from './shapes';

/** Quiet zone on every side, in modules (spec §6). */
export const QUIET_ZONE = 4;

type Layer = 'body' | 'pupil';

/** A horizontal run of `width` pupil modules starting at (x, y), in SVG path syntax. */
function pupilRun(shape: EyePupilShape, x: number, y: number, width: number): string {
  switch (shape) {
    case 'square':
      return `M${x} ${y}h${width}v1h-${width}z`;
    default:
      return assertNever(shape);
  }
}

/** The 3×3 centre of each of the three finder patterns. */
function isPupil(code: QrCode, x: number, y: number): boolean {
  if (code.types[y]?.[x] !== 'finder') return false;
  const far = code.size - 4;
  const centres: readonly (readonly [number, number])[] = [
    [3, 3],
    [far, 3],
    [3, far],
  ];
  return centres.some(([cx, cy]) => Math.abs(x - cx) <= 1 && Math.abs(y - cy) <= 1);
}

export interface RenderOptions {
  /**
   * Declared width and height in pixels, for a downloaded file (feature ADR-0003). Without it the
   * SVG has only a `viewBox` and scales to its container, as the preview needs.
   */
  readonly size?: number;
}

export function renderSvg(code: QrCode, style: StyleSettings, options: RenderOptions = {}): string {
  const pupilColor: HexColor = style.eyePupilColor ?? style.moduleColor;
  const separatePupils = pupilColor !== style.moduleColor;
  const layerOf = (x: number, y: number): Layer =>
    separatePupils && isPupil(code, x, y) ? 'pupil' : 'body';
  const run: Record<Layer, (x: number, y: number, width: number) => string> = {
    body: (x, y, width) => dotRun(style.dotShape, x, y, width),
    pupil: (x, y, width) => pupilRun(style.eyePupilShape, x, y, width),
  };

  const paths: Record<Layer, string> = { body: '', pupil: '' };
  code.modules.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x++;
        continue;
      }
      const layer = layerOf(x, y);
      const start = x;
      while (x < row.length && row[x] && layerOf(x, y) === layer) x++;
      paths[layer] += run[layer](start + QUIET_ZONE, y + QUIET_ZONE, x - start);
    }
  });

  const n = code.size + 2 * QUIET_ZONE;
  const size =
    options.size === undefined ? '' : ` width="${options.size}" height="${options.size}"`;
  let svg =
    `<svg xmlns="http://www.w3.org/2000/svg"${size} viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true">` +
    `<rect width="${n}" height="${n}" fill="${style.backgroundColor}"/>`;
  if (paths.body) svg += `<path fill="${style.moduleColor}" d="${paths.body}"/>`;
  if (paths.pupil) svg += `<path fill="${pupilColor}" d="${paths.pupil}"/>`;
  return `${svg}</svg>`;
}
