import type { ReadabilityReason, Side } from '@/core/readability';

/** The banner's heading and the accessible name of its region (screens.md SCR-01, microcopy). */
export const WARNING_TITLE = 'Some scanners may not read this code';

/** What is wrong, and what to do about it. */
interface ReasonText {
  readonly sentence: string;
  readonly hint: string;
}

const MODULES_CLOSE = 'Modules and background are close in brightness.';
const PUPILS_CLOSE = 'Pupils and background are close in brightness.';
const SAME_POLARITY = 'Make both darker or both lighter.';

/**
 * Fixed texts per reason kind and side: no contrast numbers, hex codes or visitor input
 * (spec §6.1). A new reason kind fails to compile here until it has its text.
 */
const TEXT = {
  'module-contrast': {
    darker: {
      sentence: MODULES_CLOSE,
      hint: 'Darken the modules, lighten the background or reset colors.',
    },
    lighter: {
      sentence: MODULES_CLOSE,
      hint: 'Lighten the modules, darken the background or reset colors.',
    },
  },
  inversion: {
    sentence: "Light modules on a dark background aren't read by every scanner.",
    hint: 'Swap colors or make the modules darker.',
  },
  'pupil-contrast': {
    darker: {
      sentence: PUPILS_CLOSE,
      hint: 'Darken the pupils or choose Same as module color.',
    },
    lighter: {
      sentence: PUPILS_CLOSE,
      hint: 'Lighten the pupils or choose Same as module color.',
    },
  },
  'mixed-polarity': {
    lighter: {
      sentence: 'Pupils are lighter than the background, but modules are darker.',
      hint: SAME_POLARITY,
    },
    darker: {
      sentence: 'Pupils are darker than the background, but modules are lighter.',
      hint: SAME_POLARITY,
    },
  },
} as const satisfies {
  readonly [K in ReadabilityReason['kind']]: K extends 'inversion'
    ? ReasonText
    : Readonly<Record<Side, ReasonText>>;
};

function textOf(reason: ReadabilityReason): ReasonText {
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

/** The reason sentence and its hint, as one list item reads. */
export function reasonText(reason: ReadabilityReason): string {
  const { sentence, hint } = textOf(reason);
  return `${sentence} ${hint}`;
}

/** The reason alone, for the preview bar when there are several (c3-redesign AC-06). */
export function reasonSentence(reason: ReadabilityReason): string {
  return textOf(reason).sentence;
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
