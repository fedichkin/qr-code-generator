/**
 * Our own SVG renderer (project ADR-0002, feature ADR-0006). It takes only the matrix and the
 * style — never the visitor's content — so the markup holds nothing but numbers and #rrggbb colors.
 * Colors go in presentation attributes (`fill`), never `style=`, to stay inside the CSP (ADR-0008).
 *
 * Layers (dot-shape ADR-0002): background, dots (dark modules outside the corner eyes, in the dot
 * shape), eye frames, eye pupils — each eye part a whole figure in its own shape (eye-style
 * ADR-0001). An empty layer gives no `<path>`.
 */
import type { QrCode } from '../qr';
import type { HexColor, StyleSettings } from '../style';
import { dotRun, eyeFrame, eyePupil } from './shapes';

/** Quiet zone on every side, in modules (spec §6). */
export const QUIET_ZONE = 4;

/** Top-left cells of the three corner eyes, in matrix coordinates. */
function eyeCorners(code: QrCode): readonly (readonly [number, number])[] {
  const far = code.size - 7;
  return [
    [0, 0],
    [far, 0],
    [0, far],
  ];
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
  const isDot = (x: number, y: number) => code.types[y]?.[x] !== 'finder';

  let dots = '';
  code.modules.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x] || !isDot(x, y)) {
        x++;
        continue;
      }
      const start = x;
      while (x < row.length && row[x] && isDot(x, y)) x++;
      dots += dotRun(style.dotShape, start + QUIET_ZONE, y + QUIET_ZONE, x - start);
    }
  });

  let frames = '';
  let pupils = '';
  for (const [x, y] of eyeCorners(code)) {
    frames += eyeFrame(style.eyeFrameShape, x + QUIET_ZONE, y + QUIET_ZONE);
    pupils += eyePupil(style.eyePupilShape, x + QUIET_ZONE, y + QUIET_ZONE);
  }

  const n = code.size + 2 * QUIET_ZONE;
  const size =
    options.size === undefined ? '' : ` width="${options.size}" height="${options.size}"`;
  let svg =
    `<svg xmlns="http://www.w3.org/2000/svg"${size} viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" aria-hidden="true">` +
    `<rect width="${n}" height="${n}" fill="${style.backgroundColor}"/>`;
  // Only non-square layers are smoothed (dot-shape ADR-0003, eye-style sad §8); square dots,
  // frames and pupils inherit crispEdges from the root, so they rasterise as before the steps.
  const smooth = (shape: string) =>
    shape === 'square' ? '' : ' shape-rendering="geometricPrecision"';
  if (dots) svg += `<path fill="${style.moduleColor}"${smooth(style.dotShape)} d="${dots}"/>`;
  if (frames) {
    svg += `<path fill="${style.moduleColor}"${smooth(style.eyeFrameShape)} d="${frames}"/>`;
  }
  if (pupils) svg += `<path fill="${pupilColor}"${smooth(style.eyePupilShape)} d="${pupils}"/>`;
  return `${svg}</svg>`;
}
