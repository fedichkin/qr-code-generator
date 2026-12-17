import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import type { ReadabilityReason } from '@/core/readability';
import { ReadabilityWarning } from './index';

const TITLE = 'Some scanners may not read this code';

const TEXTS: readonly [ReadabilityReason, string][] = [
  [
    { kind: 'module-contrast', side: 'darker' },
    'Modules and background are close in brightness. Darken the modules, lighten the background or reset colors.',
  ],
  [
    { kind: 'module-contrast', side: 'lighter' },
    'Modules and background are close in brightness. Lighten the modules, darken the background or reset colors.',
  ],
  [
    { kind: 'inversion' },
    "Light modules on a dark background aren't read by every scanner. Swap colors or make the modules darker.",
  ],
  [
    { kind: 'pupil-contrast', side: 'darker' },
    'Pupils and background are close in brightness. Darken the pupils or choose Same as module color.',
  ],
  [
    { kind: 'pupil-contrast', side: 'lighter' },
    'Pupils and background are close in brightness. Lighten the pupils or choose Same as module color.',
  ],
  [
    { kind: 'mixed-polarity', pupilSide: 'lighter' },
    'Pupils are lighter than the background, but modules are darker. Make both darker or both lighter.',
  ],
  [
    { kind: 'mixed-polarity', pupilSide: 'darker' },
    'Pupils are darker than the background, but modules are lighter. Make both darker or both lighter.',
  ],
];

const banner = () => screen.queryByRole('region', { name: TITLE });

describe('ReadabilityWarning — visible banner', () => {
  it('renders no banner without reasons', () => {
    render(<ReadabilityWarning reasons={[]} />);
    expect(banner()).toBeNull();
  });

  it('is a region named by its h2', () => {
    render(<ReadabilityWarning reasons={[{ kind: 'inversion' }]} />);
    const region = banner();
    expect(region).not.toBeNull();
    expect(within(region!).getByRole('heading', { level: 2, name: TITLE })).toBeInTheDocument();
  });

  it.each(TEXTS)('%o → its exact text', (reason, text) => {
    render(<ReadabilityWarning reasons={[reason]} />);
    const items = within(banner()!).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual([text]);
  });

  it('lists four reasons in the order received', () => {
    const reasons: ReadabilityReason[] = [
      { kind: 'module-contrast', side: 'lighter' },
      { kind: 'inversion' },
      { kind: 'pupil-contrast', side: 'darker' },
      { kind: 'mixed-polarity', pupilSide: 'darker' },
    ];
    render(<ReadabilityWarning reasons={reasons} />);
    const list = within(banner()!).getByRole('list');
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((item) => item.textContent),
    ).toEqual(
      reasons.map(
        (reason) => TEXTS.find(([r]) => JSON.stringify(r) === JSON.stringify(reason))![1],
      ),
    );
  });

  it('has no live region, focus stop or button, and does not move focus', () => {
    const before = document.activeElement;
    render(
      <ReadabilityWarning
        reasons={[{ kind: 'module-contrast', side: 'darker' }, { kind: 'inversion' }]}
      />,
    );
    const region = banner()!;
    for (const element of [region, ...region.querySelectorAll('*')]) {
      expect(element).not.toHaveAttribute('aria-live');
      expect(element).not.toHaveAttribute('role', 'status');
      expect(element).not.toHaveAttribute('tabindex');
    }
    expect(within(region).queryByRole('button')).toBeNull();
    expect(within(region).queryByRole('link')).toBeNull();
    expect(document.activeElement).toBe(before);
  });

  it('shows only the closed set of texts — no numbers or hex codes', () => {
    render(<ReadabilityWarning reasons={TEXTS.map(([reason]) => reason)} />);
    expect(banner()!.textContent).not.toMatch(/#[0-9a-f]{3,6}|\d/i);
  });
});
