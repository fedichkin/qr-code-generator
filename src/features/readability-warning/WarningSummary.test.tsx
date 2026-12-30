import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ReadabilityReason } from '@/core/readability';
import { WarningSummary } from './index';
import { reasonText } from './messages';

const CONTRAST: ReadabilityReason = { kind: 'module-contrast', side: 'darker' };
const INVERSION: ReadabilityReason = { kind: 'inversion' };
const PUPIL: ReadabilityReason = { kind: 'pupil-contrast', side: 'lighter' };
const MIXED: ReadabilityReason = { kind: 'mixed-polarity', pupilSide: 'lighter' };

const textOf = (reasons: readonly ReadabilityReason[]) =>
  [...render(<WarningSummary reasons={reasons} />).container.querySelectorAll('span')]
    .filter((span) => span.childElementCount === 0)
    .map((span) => span.textContent);

describe('WarningSummary (c3-redesign AC-06)', () => {
  it('is nothing without a reason — not even "No readability risks now."', () => {
    const { container } = render(<WarningSummary reasons={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('is the whole text of a single reason, without a count', () => {
    expect(textOf([INVERSION])).toEqual([reasonText(INVERSION)]);
  });

  it.each([
    [[CONTRAST, INVERSION], '+1'],
    [[CONTRAST, INVERSION, PUPIL], '+2'],
    [[CONTRAST, INVERSION, PUPIL, MIXED], '+3'],
  ])('is the first sentence of the first reason and the count of the others', (reasons, more) => {
    expect(textOf(reasons)).toEqual(['Modules and background are close in brightness.', more]);
  });

  it.each<[ReadabilityReason, string]>([
    [CONTRAST, 'Modules and background are close in brightness.'],
    [
      { kind: 'module-contrast', side: 'lighter' },
      'Modules and background are close in brightness.',
    ],
    [INVERSION, "Light modules on a dark background aren't read by every scanner."],
    [{ kind: 'pupil-contrast', side: 'darker' }, 'Pupils and background are close in brightness.'],
    [PUPIL, 'Pupils and background are close in brightness.'],
    [MIXED, 'Pupils are lighter than the background, but modules are darker.'],
    [
      { kind: 'mixed-polarity', pupilSide: 'darker' },
      'Pupils are darker than the background, but modules are lighter.',
    ],
  ])('says the first sentence of %j', (reason, sentence) => {
    expect(textOf([reason, INVERSION])[0]).toBe(sentence);
    expect(reasonText(reason).startsWith(`${sentence} `)).toBe(true);
  });

  it('announces nothing and has no name of its own: the card does both', () => {
    const { container } = render(<WarningSummary reasons={[CONTRAST, INVERSION]} />);
    expect(container.querySelector('[aria-live], [role], [aria-label]')).toBeNull();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
