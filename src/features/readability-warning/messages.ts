import type { ReadabilityReason, Side } from '@/core/readability';

/** The banner's heading and the accessible name of its region (screens.md SCR-01, microcopy). */
export const WARNING_TITLE = 'Some scanners may not read this code';

/**
 * A fixed sentence per reason kind and side: no contrast numbers, hex codes or visitor input
 * (spec §6.1). A new reason kind fails to compile here until it has its text.
 */
const TEXT = {
  'module-contrast': {
    darker:
      'Modules and background are close in brightness. Darken the modules, lighten the background or reset colors.',
    lighter:
      'Modules and background are close in brightness. Lighten the modules, darken the background or reset colors.',
  },
  inversion:
    "Light modules on a dark background aren't read by every scanner. Swap colors or make the modules darker.",
  'pupil-contrast': {
    darker:
      'Pupils and background are close in brightness. Darken the pupils or choose Same as module color.',
    lighter:
      'Pupils and background are close in brightness. Lighten the pupils or choose Same as module color.',
  },
  'mixed-polarity': {
    lighter:
      'Pupils are lighter than the background, but modules are darker. Make both darker or both lighter.',
    darker:
      'Pupils are darker than the background, but modules are lighter. Make both darker or both lighter.',
  },
} as const satisfies {
  readonly [K in ReadabilityReason['kind']]: K extends 'inversion'
    ? string
    : Readonly<Record<Side, string>>;
};

/** The reason sentence and its hint, as one list item reads. */
export function reasonText(reason: ReadabilityReason): string {
  switch (reason.kind) {
    case 'module-contrast':
    case 'pupil-contrast':
      return TEXT[reason.kind][reason.side];
    case 'inversion':
      return TEXT.inversion;
    case 'mixed-polarity':
      return TEXT['mixed-polarity'][reason.pupilSide];
  }
}

/** Said once when the settled reasons become empty after an announced non-empty set. */
export const NO_RISKS_ANNOUNCEMENT = 'No readability risks now.';

/** The whole current warning as one polite announcement: the title, then every reason in order. */
export function announcement(reasons: readonly ReadabilityReason[]): string {
  return `${WARNING_TITLE}. ${reasons.map(reasonText).join(' ')}`;
}

/** The identity of a set of reasons for announcing: kinds and sides, in order. */
export function reasonsKey(reasons: readonly ReadabilityReason[]): string {
  return reasons
    .map((reason) => {
      switch (reason.kind) {
        case 'module-contrast':
        case 'pupil-contrast':
          return `${reason.kind}/${reason.side}`;
        case 'inversion':
          return reason.kind;
        case 'mixed-polarity':
          return `${reason.kind}/${reason.pupilSide}`;
      }
    })
    .join(',');
}
