/// <reference lib="dom" />
import { expect, type Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { openAccordion } from './accordion';
import { inCornerEye } from './download';

/*
 * eye-style sad §8 «Тестовий харнес», spec §6 «Відповідність файлу прев'ю»: corner eyes are told
 * by control points in each eye, not by assuming every dark eye module is solid — a circle frame
 * leaves the corners of its 7×7 cell in the background colour.
 */

export type EyeShape = 'square' | 'rounded' | 'circle';
export type EyeShapeName = 'Square' | 'Rounded' | 'Circle';
export const EYE_SHAPES: readonly EyeShapeName[] = ['Square', 'Rounded', 'Circle'];
export const EYE_SHAPE_VALUE: Readonly<Record<EyeShapeName, EyeShape>> = {
  Square: 'square',
  Rounded: 'rounded',
  Circle: 'circle',
};

/** The applied colours of a code with eyes; `pupil` is the drawn pupil colour (module when following). */
export interface EyeColours {
  readonly module: string;
  readonly background: string;
  readonly pupil: string;
}

/** Quiet zone on every side, in modules — written out here, not imported from `src`. */
const QUIET_ZONE = 4;

type Role = keyof EyeColours;

/**
 * The control points of one eye (spec §6), in modules from the top-left corner of its 7×7 cell,
 * with the colour each must have. The frame corner (0.25, 0.25) and the point (0.75, 0.75) tell the
 * frame shape apart; the pupil shape is checked by comparing the file with the preview.
 */
export function controlPoints(frame: EyeShape): readonly (readonly [number, number, Role])[] {
  return [
    [3.5, 3.5, 'pupil'],
    [3.5, 0.5, 'module'],
    [0.5, 3.5, 'module'],
    [6.5, 3.5, 'module'],
    [3.5, 6.5, 'module'],
    [3.5, 1.5, 'background'],
    [1.5, 3.5, 'background'],
    [5.5, 3.5, 'background'],
    [3.5, 5.5, 'background'],
    [0.25, 0.25, frame === 'square' ? 'module' : 'background'],
    [0.75, 0.75, frame === 'circle' ? 'background' : 'module'],
  ];
}

function rgb(hex: string): number[] {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}

/** Top-left cells of the three corner eyes, in modules with the quiet zone. */
export function eyeOrigins(modules: number): readonly (readonly [number, number])[] {
  const far = modules - QUIET_ZONE - 7;
  return [
    [QUIET_ZONE, QUIET_ZONE],
    [far, QUIET_ZONE],
    [QUIET_ZONE, far],
  ];
}

/**
 * Every control point of the three eyes that is not its expected colour (each channel within
 * `tolerance`), as `"eye <i> (x, y): expected <role> <hex>, got <hex>"`. Empty means the eyes are
 * drawn with `frame` and the applied colours.
 */
export function eyeProbe(
  bytes: Buffer,
  modules: number,
  colours: EyeColours,
  frame: EyeShape,
  tolerance = 0,
): string[] {
  const png = PNG.sync.read(bytes);
  const scale = png.width / modules;
  const wrong: string[] = [];
  eyeOrigins(modules).forEach(([ex, ey], eye) => {
    for (const [px, py, role] of controlPoints(frame)) {
      const x = Math.floor((ex + px) * scale);
      const y = Math.floor((ey + py) * scale);
      const i = (y * png.width + x) * 4;
      const pixel = [...png.data.subarray(i, i + 3)];
      const expected = rgb(colours[role]);
      if (pixel.some((v, k) => Math.abs(v - expected[k]!) > tolerance)) {
        const got = '#' + pixel.map((v) => v.toString(16).padStart(2, '0')).join('');
        wrong.push(`eye ${eye} (${px}, ${py}): expected ${role} ${colours[role]}, got ${got}`);
      }
    }
  });
  return wrong;
}

/** Largest per-channel distance of `pixel` from the segment between colours a and b. */
function segmentDeviation(pixel: number[], a: number[], b: number[]): number {
  const d = b.map((v, i) => v - a[i]!);
  const length = d.reduce((sum, v) => sum + v * v, 0);
  const t =
    length === 0
      ? 0
      : Math.min(
          1,
          Math.max(0, d.reduce((sum, v, i) => sum + (pixel[i]! - a[i]!) * v, 0) / length),
        );
  return Math.max(...pixel.map((v, i) => Math.abs(v - (a[i]! + t * d[i]!))));
}

/**
 * The largest per-channel deviation of any pixel from the nearer of the segments
 * background — modules and background — pupil (sad §8): smoothed edges mix a figure's colour with
 * the background only. A pupil that follows the module colour makes both segments one.
 */
export function mixDeviation(bytes: Buffer, colours: EyeColours): number {
  const png = PNG.sync.read(bytes);
  const background = rgb(colours.background);
  const module = rgb(colours.module);
  const pupil = rgb(colours.pupil);
  let worst = 0;
  for (let i = 0; i < png.data.length; i += 4) {
    const pixel = [...png.data.subarray(i, i + 3)];
    worst = Math.max(
      worst,
      Math.min(
        segmentDeviation(pixel, background, module),
        segmentDeviation(pixel, background, pupil),
      ),
    );
  }
  return worst;
}

/** The matrix with every cell of the three corner eyes cleared: eyes are checked by `eyeProbe`. */
export function withoutEyes(matrix: readonly (readonly boolean[])[]): boolean[][] {
  const modules = matrix.length;
  return matrix.map((row, y) => row.map((dark, x) => dark && !inCornerEye(modules, x, y)));
}

/* Locators for the «Corner eyes» block and the «Pupil color» field (eye-style screens.md SCR-01). */

export function frameRadio(page: Page, name: EyeShapeName) {
  return page
    .getByRole('group', { name: 'Frame shape', exact: true })
    .getByRole('radio', { name, exact: true });
}

export function pupilRadio(page: Page, name: EyeShapeName) {
  return page
    .getByRole('group', { name: 'Pupil shape', exact: true })
    .getByRole('radio', { name, exact: true });
}

/** Chooses a frame and a pupil shape by clicking their cards and waits until both are checked. */
export async function chooseEyes(page: Page, frame: EyeShapeName, pupil: EyeShapeName) {
  await openAccordion(page, 'Shapes');
  await frameRadio(page, frame).click();
  await expect(frameRadio(page, frame)).toBeChecked();
  await pupilRadio(page, pupil).click();
  await expect(pupilRadio(page, pupil)).toBeChecked();
}

export function pupilGroup(page: Page) {
  return page.getByRole('group', { name: 'Pupil color', exact: true });
}

export function pupilHex(page: Page) {
  return pupilGroup(page).getByRole('textbox', { name: 'Hex code' });
}

export function samePupilAsModule(page: Page) {
  return pupilGroup(page).getByRole('radio', { name: /^Same as module color/ });
}

/** Gives the pupil a custom colour through its hex field and waits until it is applied. */
export async function applyPupil(page: Page, code: string) {
  await openAccordion(page, 'Colors');
  await pupilHex(page).fill(code);
  await pupilHex(page).press('Enter');
  await expect(pupilHex(page)).toHaveValue(code);
  await expect(samePupilAsModule(page)).not.toBeChecked();
}
