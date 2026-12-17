import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_STYLE, type HexColor, type StyleSettings } from '@/core/style';
import { ColorSettings } from './index';

const FORMAT = 'Enter 3 or 6 hex digits, with or without #, like #ff6633.';
const SAME = 'Module and background colors must be different.';
const PUPIL_BG = 'Pupil and background colors must be different.';
const GROUP = {
  module: 'Module color',
  background: 'Background color',
  pupil: 'Pupil color',
} as const;
type Target = keyof typeof GROUP;

const onStyleChange = vi.fn<(style: StyleSettings) => void>();

afterEach(() => {
  // The invariant holds for every style the feature ever hands up (ADR-0001).
  for (const [style] of onStyleChange.mock.calls) {
    expect(style.moduleColor.toLowerCase()).not.toBe(style.backgroundColor.toLowerCase());
    expect(style.eyePupilColor?.toLowerCase()).not.toBe(style.backgroundColor.toLowerCase());
  }
  onStyleChange.mockReset();
});

function Harness({ initial }: { initial: StyleSettings }) {
  const [style, setStyle] = useState(initial);
  return (
    <ColorSettings
      style={style}
      onStyleChange={(next) => {
        onStyleChange(next);
        setStyle(next);
      }}
    />
  );
}

function setup(
  moduleColor = '#000000',
  backgroundColor = '#ffffff',
  eyePupilColor: string | null = null,
) {
  render(
    <Harness
      initial={{
        ...DEFAULT_STYLE,
        moduleColor: moduleColor as HexColor,
        backgroundColor: backgroundColor as HexColor,
        eyePupilColor: eyePupilColor as HexColor | null,
      }}
    />,
  );
  return userEvent.setup();
}

const group = (target: Target) => within(screen.getByRole('group', { name: GROUP[target] }));
const field = (target: Target) =>
  group(target).getByRole<HTMLInputElement>('textbox', { name: 'Hex code' });
const slot = (target: Target) =>
  document.getElementById(field(target).getAttribute('aria-describedby')!)!;
const picker = (target: Target) =>
  group(target).getByLabelText<HTMLInputElement>(`Pick ${target} color`);
const radio = (target: Target, name: string) => group(target).getByRole('radio', { name });
const checkedNames = (target: Target) =>
  group(target)
    .getAllByRole<HTMLInputElement>('radio')
    .filter((r) => r.checked)
    .map((r) => r.value);
const lastStyle = () => onStyleChange.mock.lastCall?.[0];

async function typeAndEnter(
  user: ReturnType<typeof userEvent.setup>,
  target: Target,
  text: string,
) {
  await user.clear(field(target));
  if (text) await user.type(field(target), text);
  await user.keyboard('{Enter}');
}

const cleanups: Array<() => void> = [];

// Mutation records keep text that was added and removed again between two checks.
function watchSlots() {
  const records: MutationRecord[] = [];
  const observer = new MutationObserver((batch) => records.push(...batch));
  for (const t of ['module', 'background'] as const) {
    observer.observe(slot(t), { childList: true, subtree: true, characterData: true });
  }
  cleanups.push(() => {
    records.push(...observer.takeRecords());
    observer.disconnect();
  });
  return records;
}

function seenText(records: MutationRecord[]) {
  for (const flush of cleanups.splice(0)) flush();
  return records
    .flatMap((record) => [...record.addedNodes].map((node) => node.textContent ?? ''))
    .filter((content) => content !== '');
}

describe('ColorSettings', () => {
  it('renders a Colors section with the three color groups', () => {
    setup();
    const section = screen.getByRole('region', { name: 'Colors' });
    expect(within(section).getByRole('heading', { level: 2, name: 'Colors' })).toBeInTheDocument();
    const groups = within(section).getAllByRole('group');
    expect(groups).toHaveLength(3);
    expect(groups[0]).toHaveAccessibleName('Module color');
    expect(groups[1]).toHaveAccessibleName('Background color');
    expect(groups[2]).toHaveAccessibleName('Pupil color');
    expect(checkedNames('module')).toEqual(['#000000']);
    expect(checkedNames('background')).toEqual(['#ffffff']);
  });

  it('applies a module swatch and shows its code (AC-01)', async () => {
    const user = setup();
    await user.click(radio('module', 'Espresso #2a1e16'));
    expect(lastStyle()).toMatchObject({ moduleColor: '#2a1e16', backgroundColor: '#ffffff' });
    expect(field('module')).toHaveValue('#2a1e16');
    expect(checkedNames('module')).toEqual(['#2a1e16']);
  });

  it('applies a background swatch without touching the module color (AC-03)', async () => {
    const user = setup();
    await user.click(radio('background', 'Peach #fde8d7'));
    expect(lastStyle()).toMatchObject({ moduleColor: '#000000', backgroundColor: '#fde8d7' });
  });

  it('applies "FF6B35" + Enter as #ff6b35 and checks no swatch (AC-02)', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', 'FF6B35');
    expect(lastStyle()?.moduleColor).toBe('#ff6b35');
    expect(field('module')).toHaveValue('#ff6b35');
    expect(checkedNames('module')).toEqual([]);
  });

  it('applies "#f63" as #ff6633 (AC-02)', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', '#f63');
    expect(field('module')).toHaveValue('#ff6633');
  });

  it('applies " #ff6b35 " on blur, without the whitespace (AC-02)', async () => {
    const user = setup();
    await user.clear(field('module'));
    await user.type(field('module'), ' #ff6b35 ');
    expect(onStyleChange).not.toHaveBeenCalled();
    await user.tab();
    expect(lastStyle()?.moduleColor).toBe('#ff6b35');
    expect(field('module')).toHaveValue('#ff6b35');
  });

  it('checks the matching swatch for a typed color that is a swatch (AC-02)', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', '#7A1F2B');
    expect(checkedNames('module')).toEqual(['#7a1f2b']);
  });

  it('shows no explanation while typing (AC-04)', async () => {
    const user = setup();
    await user.clear(field('module'));
    await user.type(field('module'), 'oran');
    expect(slot('module')).toHaveTextContent('');
    expect(field('module')).not.toHaveAttribute('aria-invalid');
  });

  it('explains "orange" + Enter, keeps the text and does not apply it (AC-04)', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', 'orange');
    expect(slot('module')).toHaveTextContent(FORMAT);
    expect(field('module')).toHaveValue('orange');
    expect(field('module')).toHaveAttribute('aria-invalid', 'true');
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it.each(['#ff6b35ff', 'rgb(255, 107, 53)', '#ff6b3'])(
    'explains %j as a format error (AC-04)',
    async (text) => {
      const user = setup();
      await typeAndEnter(user, 'background', text);
      expect(slot('background')).toHaveTextContent(FORMAT);
      expect(onStyleChange).not.toHaveBeenCalled();
    },
  );

  it('returns a blank field to the applied code and clears the format explanation', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', 'orange');
    await user.clear(field('module'));
    await user.type(field('module'), '   ');
    await user.keyboard('{Enter}');
    expect(field('module')).toHaveValue('#000000');
    expect(slot('module')).toHaveTextContent('');
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it('keeps same-colors when a blank field is committed (the pair did not change)', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await user.click(radio('background', 'White #ffffff'));
    await typeAndEnter(user, 'background', '#2a1e16');
    expect(slot('background')).toHaveTextContent(SAME);
    await user.clear(field('background'));
    await user.type(field('background'), '  ');
    await user.keyboard('{Enter}');
    expect(field('background')).toHaveValue('#ffffff');
    expect(slot('background')).toHaveTextContent(SAME);
  });

  it('discards "orange" and its explanation when a module swatch is chosen', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', 'orange');
    await user.click(radio('module', 'Plum #4b2a4f'));
    expect(field('module')).toHaveValue('#4b2a4f');
    expect(slot('module')).toHaveTextContent('');
    expect(field('module')).not.toHaveAttribute('aria-invalid');
  });

  it('discards "orange" and its explanation when the already checked swatch is chosen again (AC-04)', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', 'orange');
    expect(checkedNames('module')).toEqual(['#000000']);
    await user.click(radio('module', 'Black #000000'));
    expect(field('module')).toHaveValue('#000000');
    expect(slot('module')).toHaveTextContent('');
    expect(field('module')).not.toHaveAttribute('aria-invalid');
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it('keeps the same-colors explanation in the other field when the checked swatch is chosen again (AC-05)', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await typeAndEnter(user, 'background', '#2A1E16');
    expect(slot('background')).toHaveTextContent(SAME);

    await user.click(radio('module', 'Espresso #2a1e16'));

    expect(slot('background')).toHaveTextContent(SAME);
    expect(field('background')).toHaveValue('#2A1E16');
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it('refuses a typed background equal to the modules in other case, keeping the text (AC-05)', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await typeAndEnter(user, 'background', '#2A1E16');
    expect(slot('background')).toHaveTextContent(SAME);
    expect(field('background')).toHaveValue('#2A1E16');
    expect(field('background')).not.toHaveAttribute('aria-invalid');
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it('refuses a background swatch equal to the modules, keeping checked on the applied one (AC-05)', async () => {
    const user = setup('#fff6dc', '#fde8d7');
    await user.click(radio('background', 'Cream #fff6dc'));
    expect(slot('background')).toHaveTextContent(SAME);
    expect(checkedNames('background')).toEqual(['#fde8d7']);
    expect(field('background')).toHaveValue('#fde8d7');
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it('discards typed text when a refused swatch caused the refusal (one-slot rule)', async () => {
    const user = setup('#fff6dc', '#ffffff');
    await typeAndEnter(user, 'background', 'orange');
    await user.click(radio('background', 'Cream #fff6dc'));
    expect(slot('background')).toHaveTextContent(SAME);
    expect(field('background')).toHaveValue('#ffffff');
  });

  it('skips a matching picker drag silently and applies the next color (AC-05)', () => {
    setup('#2a1e16', '#ffffff');
    fireEvent.input(picker('background'), { target: { value: '#2a1e16' } });
    expect(onStyleChange).not.toHaveBeenCalled();
    expect(slot('background')).toHaveTextContent('');
    fireEvent.input(picker('background'), { target: { value: '#2a1e17' } });
    expect(lastStyle()?.backgroundColor).toBe('#2a1e17');
    expect(field('background')).toHaveValue('#2a1e17');
  });

  it('explains a picker pick finished on the matching color and returns the picker (AC-05)', () => {
    setup('#2a1e16', '#ffffff');
    fireEvent.input(picker('background'), { target: { value: '#2a1e16' } });
    fireEvent.change(picker('background'), { target: { value: '#2a1e16' } });
    expect(slot('background')).toHaveTextContent(SAME);
    expect(picker('background').value).toBe('#ffffff');
    // The finished pick is reported (readability-warning ADR-0003), but with the colors unchanged.
    expect(onStyleChange).toHaveBeenCalledTimes(1);
    expect(lastStyle()).toMatchObject({ moduleColor: '#2a1e16', backgroundColor: '#ffffff' });
  });

  it('clears same-colors in both fields after any successful change, without applying the refused color', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await typeAndEnter(user, 'background', '#2a1e16');
    expect(slot('background')).toHaveTextContent(SAME);
    await user.click(radio('module', 'Olive #4a5a1c'));
    expect(slot('background')).toHaveTextContent('');
    expect(lastStyle()).toMatchObject({ moduleColor: '#4a5a1c', backgroundColor: '#ffffff' });
  });

  it('applies a once-refused valid code on an explicit Enter after the other color changed (AC-02)', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await typeAndEnter(user, 'background', '#2a1e16');
    await user.click(radio('module', 'Olive #4a5a1c'));
    expect(field('background')).toHaveValue('#2a1e16');
    expect(slot('background')).toHaveTextContent('');

    await user.click(field('background'));
    await user.keyboard('{Enter}');

    expect(lastStyle()).toMatchObject({ moduleColor: '#4a5a1c', backgroundColor: '#2a1e16' });
    expect(slot('background')).toHaveTextContent('');
  });

  it('does not apply a once-refused code on blur alone (AC-05)', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await typeAndEnter(user, 'background', '#2a1e16');
    await user.click(radio('module', 'Olive #4a5a1c'));
    await user.click(field('background'));
    await user.tab();
    expect(lastStyle()?.backgroundColor).toBe('#ffffff');
    expect(field('background')).toHaveValue('#2a1e16');
  });

  it('keeps a format explanation in the other field after a successful change', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', 'orange');
    await user.click(radio('background', 'Sage #e3eedb'));
    expect(slot('module')).toHaveTextContent(FORMAT);
    expect(field('module')).toHaveValue('orange');
  });

  it('announces the same refusal again by replacing the slot text', async () => {
    const user = setup('#fff6dc', '#ffffff');
    await user.click(radio('background', 'Cream #fff6dc'));
    const first = slot('background').firstElementChild;
    expect(first).toHaveTextContent(SAME);
    await user.click(radio('background', 'Cream #fff6dc'));
    expect(slot('background').firstElementChild).not.toBe(first);
    expect(slot('background')).toHaveTextContent(SAME);
  });

  it('does nothing on a second commit of the same text (Enter, then blur)', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await typeAndEnter(user, 'background', '#2a1e16');
    const first = slot('background').firstElementChild;
    await user.tab();
    expect(slot('background').firstElementChild).toBe(first);
    expect(onStyleChange).not.toHaveBeenCalled();
  });
});

describe('ColorSettings actions', () => {
  const button = (name: 'Reset colors' | 'Swap colors') => screen.getByRole('button', { name });

  it('offers Reset colors and Swap colors after the three groups, in Tab order', () => {
    setup();
    const last = screen.getByRole('group', { name: 'Pupil color' });
    for (const name of ['Reset colors', 'Swap colors'] as const) {
      expect(button(name)).toHaveAttribute('type', 'button');
      expect(
        last.compareDocumentPosition(button(name)) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
  });

  it('resets to black on white and discards "orange" and its explanation (AC-06)', async () => {
    const user = setup('#2a1e16', '#fcd5b5');
    await typeAndEnter(user, 'background', 'orange');
    await user.click(button('Reset colors'));
    expect(lastStyle()).toMatchObject({ moduleColor: '#000000', backgroundColor: '#ffffff' });
    expect(field('module')).toHaveValue('#000000');
    expect(field('background')).toHaveValue('#ffffff');
    expect(slot('background')).toHaveTextContent('');
    expect(checkedNames('module')).toEqual(['#000000']);
    expect(checkedNames('background')).toEqual(['#ffffff']);
  });

  it('on standard colors still discards text and explanations and adds none (AC-06)', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', 'orange');
    await user.click(button('Reset colors'));
    expect(field('module')).toHaveValue('#000000');
    expect(field('background')).toHaveValue('#ffffff');
    expect(slot('module')).toHaveTextContent('');
    expect(slot('background')).toHaveTextContent('');
    expect(field('module')).not.toHaveAttribute('aria-invalid');
  });

  it('does not hand up an unchanged pair on Reset colors (AC-06)', async () => {
    const user = setup();
    await typeAndEnter(user, 'module', 'orange');
    await user.click(button('Reset colors'));
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it('resets after a typed code was applied first, even when the original pair was standard', async () => {
    const user = setup();
    await user.clear(field('module'));
    await user.type(field('module'), '#7a1f2b');
    fireEvent.click(button('Reset colors'));
    expect(onStyleChange.mock.calls.map(([s]) => s.moduleColor)).toEqual(['#7a1f2b', '#000000']);
  });

  it('swaps the applied colors and back again (AC-07)', async () => {
    const user = setup('#2a1e16', '#fcd5b5');
    await user.click(button('Swap colors'));
    expect(lastStyle()).toMatchObject({ moduleColor: '#fcd5b5', backgroundColor: '#2a1e16' });
    expect(field('module')).toHaveValue('#fcd5b5');
    expect(field('background')).toHaveValue('#2a1e16');
    expect(checkedNames('module')).toEqual([]);
    expect(checkedNames('background')).toEqual([]);
    await user.click(button('Swap colors'));
    expect(lastStyle()).toMatchObject({ moduleColor: '#2a1e16', backgroundColor: '#fcd5b5' });
  });

  it('first applies a typed valid code on pointerdown, then swaps — without blur (ADR-0002)', async () => {
    const user = setup('#000000', '#ffffff');
    await user.clear(field('module'));
    await user.type(field('module'), '#7a1f2b');
    expect(field('module')).toHaveFocus();

    fireEvent.pointerDown(button('Swap colors'));
    fireEvent.click(button('Swap colors'));

    expect(lastStyle()).toMatchObject({ moduleColor: '#ffffff', backgroundColor: '#7a1f2b' });
    expect(field('module')).toHaveValue('#ffffff');
    expect(field('background')).toHaveValue('#7a1f2b');
  });

  it('first applies a typed valid code even on a bare click, then resets', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await user.clear(field('background'));
    await user.type(field('background'), '#fcd5b5');
    fireEvent.click(button('Reset colors'));
    expect(onStyleChange.mock.calls.map(([s]) => s.backgroundColor)).toEqual([
      '#fcd5b5',
      '#ffffff',
    ]);
    expect(lastStyle()).toMatchObject({ moduleColor: '#000000', backgroundColor: '#ffffff' });
  });

  it('swaps the previous pair when the typed code is refused, and discards text and explanation', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await user.clear(field('background'));
    await user.type(field('background'), '#2a1e16');

    fireEvent.pointerDown(button('Swap colors'));
    fireEvent.click(button('Swap colors'));

    expect(lastStyle()).toMatchObject({ moduleColor: '#ffffff', backgroundColor: '#2a1e16' });
    expect(field('background')).toHaveValue('#2a1e16');
    expect(slot('background')).toHaveTextContent('');
    expect(field('module')).toHaveValue('#ffffff');
  });

  it.each([
    ['Reset colors', 'module', 'orang'],
    ['Swap colors', 'module', 'orang'],
    ['Reset colors', 'background', '#000000'],
    ['Swap colors', 'background', '#000000'],
  ] as const)(
    'shows no explanation between pointerdown and click on %s with a %s draft "%s" (AC-06)',
    async (name, target, text) => {
      const user = setup();
      await user.clear(field(target));
      await user.type(field(target), text);

      fireEvent.pointerDown(button(name));
      expect(slot(target)).toHaveTextContent('');

      fireEvent.click(button(name));
      expect(slot('module')).toHaveTextContent('');
      expect(slot('background')).toHaveTextContent('');
    },
  );

  it('shows no explanation while the button is pressed and focus moves to it (AC-06)', async () => {
    const user = setup();
    await user.clear(field('module'));
    await user.type(field('module'), 'orang');

    await user.pointer({ keys: '[MouseLeft>]', target: button('Reset colors') });
    expect(button('Reset colors')).toHaveFocus();
    expect(slot('module')).toHaveTextContent('');

    await user.pointer({ keys: '[/MouseLeft]', target: button('Reset colors') });
    expect(field('module')).toHaveValue('#000000');
    expect(slot('module')).toHaveTextContent('');
  });

  it.each([
    ['module', 'orang'],
    ['background', '#2a1e16'],
  ] as const)(
    'a tap on Reset colors with a %s draft "%s" resets a custom pair to the standard one and never shows an explanation — blur comes after pointerup (AC-06)',
    async (target, text) => {
      const user = setup('#2a1e16', '#fcd5b5');
      await user.clear(field(target));
      await user.type(field(target), text);
      const records = watchSlots();

      await user.pointer({ keys: '[TouchA]', target: button('Reset colors') });

      expect(seenText(records)).toEqual([]);
      expect(field(target)).not.toHaveFocus();
      // The reset itself happened: the standard pair is handed up, shown and checked.
      expect(onStyleChange).toHaveBeenCalled();
      expect(lastStyle()).toMatchObject({ moduleColor: '#000000', backgroundColor: '#ffffff' });
      expect(field('module')).toHaveValue('#000000');
      expect(field('background')).toHaveValue('#ffffff');
      expect(checkedNames('module')).toEqual(['#000000']);
      expect(checkedNames('background')).toEqual(['#ffffff']);
    },
  );

  it.each([
    ['Reset colors', 'module', 'orang'],
    ['Reset colors', 'background', '#000000'],
  ] as const)(
    'a tap on %s with a %s draft "%s" on the standard pair drops the draft and never shows an explanation — blur comes after pointerup (AC-06)',
    async (name, target, text) => {
      const user = setup();
      await user.clear(field(target));
      await user.type(field(target), text);
      const records = watchSlots();

      await user.pointer({ keys: '[TouchA]', target: button(name) });

      expect(seenText(records)).toEqual([]);
      expect(field(target)).not.toHaveFocus();
      // The action itself happened: the draft is gone and the standard pair is shown and checked.
      expect(field('module')).toHaveValue('#000000');
      expect(field('background')).toHaveValue('#ffffff');
      expect(checkedNames('module')).toEqual(['#000000']);
      expect(checkedNames('background')).toEqual(['#ffffff']);
      // The pair was already standard, so nothing changed and nothing is handed up.
      expect(onStyleChange).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['module', 'orang'],
    ['background', '#000000'],
  ] as const)(
    'a tap on Swap colors with a %s draft "%s" swaps the pair and never shows an explanation — blur comes after pointerup (AC-06, AC-07)',
    async (target, text) => {
      const user = setup();
      await user.clear(field(target));
      await user.type(field(target), text);
      const records = watchSlots();

      await user.pointer({ keys: '[TouchA]', target: button('Swap colors') });

      expect(seenText(records)).toEqual([]);
      expect(field(target)).not.toHaveFocus();
      // The action itself happened: the refused/invalid draft is dropped, the applied pair swaps.
      expect(lastStyle()).toMatchObject({ moduleColor: '#ffffff', backgroundColor: '#000000' });
      expect(field('module')).toHaveValue('#ffffff');
      expect(field('background')).toHaveValue('#000000');
    },
  );

  it('a click in the gap between Reset and Swap finishes typing like any outside click (AC-02)', async () => {
    const user = setup();
    await user.clear(field('module'));
    await user.type(field('module'), '#7a1f2b');

    await user.click(button('Reset colors').parentElement!);

    expect(lastStyle()).toMatchObject({ moduleColor: '#7a1f2b', backgroundColor: '#ffffff' });
    expect(field('module')).toHaveValue('#7a1f2b');
  });

  it.each([
    ['outside the button', () => document.body],
    ['on the other action', () => button('Swap colors')],
  ])(
    'a press on Reset released %s applies the typed code and does not reset (AC-02, AC-08)',
    async (_, releaseTarget) => {
      const user = setup();
      await user.clear(field('module'));
      await user.type(field('module'), '#7a1f2b');

      await user.pointer({ keys: '[MouseLeft>]', target: button('Reset colors') });
      // Only the release: the commit must come from pointerup itself, before any click.
      fireEvent.pointerUp(releaseTarget());
      expect(lastStyle()).toMatchObject({ moduleColor: '#7a1f2b', backgroundColor: '#ffffff' });
      expect(field('module')).toHaveValue('#7a1f2b');

      await user.pointer([
        { target: releaseTarget() },
        { keys: '[/MouseLeft]', target: releaseTarget() },
      ]);
      expect(onStyleChange).toHaveBeenCalledTimes(1);
      expect(field('module')).toHaveValue('#7a1f2b');
    },
  );

  it('a right click on Reset applies the typed code and does not reset (AC-02)', async () => {
    const user = setup();
    await user.clear(field('module'));
    await user.type(field('module'), '#7a1f2b');

    await user.pointer({ keys: '[MouseRight]', target: button('Reset colors') });

    expect(lastStyle()).toMatchObject({ moduleColor: '#7a1f2b', backgroundColor: '#ffffff' });
    expect(field('module')).toHaveValue('#7a1f2b');
  });

  it('a Ctrl+click on Reset — a press that opens the context menu, no click — applies the typed code and does not reset (AC-02)', async () => {
    const user = setup();
    await user.clear(field('module'));
    await user.type(field('module'), '#7a1f2b');

    await user.pointer({ keys: '[MouseLeft>]', target: button('Reset colors') });
    expect(button('Reset colors')).toHaveFocus();
    fireEvent.contextMenu(button('Reset colors'));

    expect(lastStyle()).toMatchObject({ moduleColor: '#7a1f2b', backgroundColor: '#ffffff' });
    expect(field('module')).toHaveValue('#7a1f2b');
  });

  it('keeps typing after a press on Reset that ended without a click and left focus in the field (AC-04)', async () => {
    const user = setup();
    await user.clear(field('module'));
    await user.type(field('module'), '#7a1');

    fireEvent.pointerDown(button('Reset colors'));
    fireEvent.pointerUp(button('Reset colors'));
    expect(field('module')).toHaveFocus();
    await user.type(field('module'), 'f', { skipClick: true });

    expect(field('module')).toHaveValue('#7a1f');
    expect(slot('module')).toHaveTextContent('');
    expect(field('module')).not.toHaveAttribute('aria-invalid', 'true');
    expect(lastStyle()).not.toMatchObject({ moduleColor: '#77aa11' });
  });

  it('still finishes typing when Tab moves focus from the field to the actions (AC-04)', async () => {
    // The pupil field is the last field before the actions since eye-style step 6.
    const user = setup();
    await user.clear(field('pupil'));
    await user.type(field('pupil'), 'orang');
    await user.tab();
    expect(button('Reset colors')).toHaveFocus();
    expect(slot('pupil')).toHaveTextContent(FORMAT);
  });

  it('keeps focus on the button and works from the keyboard', async () => {
    const user = setup('#2a1e16', '#fcd5b5');
    button('Swap colors').focus();
    await user.keyboard('{Enter}');
    expect(button('Swap colors')).toHaveFocus();
    expect(lastStyle()).toMatchObject({ moduleColor: '#fcd5b5', backgroundColor: '#2a1e16' });
    button('Reset colors').focus();
    await user.keyboard(' ');
    expect(button('Reset colors')).toHaveFocus();
    expect(lastStyle()).toMatchObject({ moduleColor: '#000000', backgroundColor: '#ffffff' });
  });
});

describe('ColorSettings — pupil color (eye-style AC-03…AC-07)', () => {
  const FOLLOW = /^Same as module color/;
  const follow = () => group('pupil').getByRole<HTMLInputElement>('radio', { name: FOLLOW });

  async function commitBlank(user: ReturnType<typeof userEvent.setup>) {
    await user.clear(field('pupil'));
    await user.type(field('pupil'), '   ');
    await user.keyboard('{Enter}');
  }

  it('AC-05 empty · blank-hex: while following, a blank field shows the module color again and drops the format explanation', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await typeAndEnter(user, 'pupil', 'orange');
    expect(slot('pupil')).toHaveTextContent(FORMAT);

    await commitBlank(user);

    expect(field('pupil')).toHaveValue('#2a1e16');
    expect(slot('pupil')).toHaveTextContent('');
    expect(follow()).toBeChecked();
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it('AC-05 empty · blank-hex: with a custom pupil, a blank field shows the applied pupil again', async () => {
    const user = setup('#000000', '#ffffff', '#9a3b12');
    await typeAndEnter(user, 'pupil', 'orange');

    await commitBlank(user);

    expect(field('pupil')).toHaveValue('#9a3b12');
    expect(slot('pupil')).toHaveTextContent('');
    expect(checkedNames('pupil')).toEqual(['#9a3b12']);
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it.each([
    ['following', null, '#2a1e16'],
    ['custom', '#9a3b12', '#9a3b12'],
  ] as const)(
    'AC-05 empty · blank-hex: %s pupil keeps pupil-background — the colors did not change',
    async (_mode, pupil, shown) => {
      const user = setup('#2a1e16', '#ffffff', pupil);
      await typeAndEnter(user, 'pupil', '#FFFFFF');
      expect(slot('pupil')).toHaveTextContent(PUPIL_BG);

      await commitBlank(user);

      expect(field('pupil')).toHaveValue(shown);
      expect(slot('pupil')).toHaveTextContent(PUPIL_BG);
      expect(onStyleChange).not.toHaveBeenCalled();
    },
  );
  const button = (name: 'Reset colors' | 'Swap colors') => screen.getByRole('button', { name });

  it('renders "Pupil color": "Same as module color" first, the five pupil swatches, its picker', () => {
    setup();
    const radios = group('pupil').getAllByRole<HTMLInputElement>('radio');

    expect(radios[0]).toBe(follow());
    expect(radios.slice(1).map((r) => r.value)).toEqual([
      '#2a1e16',
      '#7a1f2b',
      '#9a3b12',
      '#4a5a1c',
      '#4b2a4f',
    ]);
    expect(picker('pupil')).toHaveAttribute('type', 'color');
  });

  it('AC-03: follows the module color by default — option checked, no swatch, field shows modules', () => {
    setup('#2a1e16', '#ffffff');

    expect(follow()).toBeChecked();
    expect(checkedNames('pupil')).toEqual(['follow']);
    expect(radio('pupil', 'Espresso #2a1e16')).not.toBeChecked();
    expect(field('pupil')).toHaveValue('#2a1e16');
    expect(picker('pupil')).toHaveValue('#2a1e16');
  });

  it('AC-03: while following, the field and picker change with the module color', async () => {
    const user = setup();
    await user.click(radio('module', 'Olive #4a5a1c'));

    expect(lastStyle()?.eyePupilColor).toBeNull();
    expect(field('pupil')).toHaveValue('#4a5a1c');
    expect(picker('pupil')).toHaveValue('#4a5a1c');
    expect(follow()).toBeChecked();
  });

  it('AC-03: a swatch makes the pupil custom and keeps the other colors', async () => {
    const user = setup();
    await user.click(radio('pupil', 'Rust #9a3b12'));

    expect(lastStyle()).toMatchObject({
      moduleColor: '#000000',
      backgroundColor: '#ffffff',
      eyePupilColor: '#9a3b12',
    });
    expect(checkedNames('pupil')).toEqual(['#9a3b12']);
    expect(field('pupil')).toHaveValue('#9a3b12');
  });

  it('AC-03: a typed code + Enter makes the pupil custom, no swatch checked', async () => {
    const user = setup();
    await typeAndEnter(user, 'pupil', 'C8553D');

    expect(lastStyle()?.eyePupilColor).toBe('#c8553d');
    expect(checkedNames('pupil')).toEqual([]);
    expect(field('pupil')).toHaveValue('#c8553d');
  });

  it('AC-03: a finished picker choice makes the pupil custom', () => {
    setup();
    fireEvent.change(picker('pupil'), { target: { value: '#123456' } });

    expect(lastStyle()?.eyePupilColor).toBe('#123456');
  });

  it('AC-03: a custom pupil does not change with the module color, even when they become equal', async () => {
    const user = setup('#000000', '#ffffff', '#9a3b12');
    await user.click(radio('module', 'Rust #9a3b12'));

    expect(lastStyle()).toMatchObject({ moduleColor: '#9a3b12', eyePupilColor: '#9a3b12' });
    expect(follow()).not.toBeChecked();
    expect(checkedNames('pupil')).toEqual(['#9a3b12']);
  });

  it('AC-03: "Same as module color" returns the pupil to following', async () => {
    const user = setup('#2a1e16', '#ffffff', '#c8553d');
    await user.click(follow());

    expect(lastStyle()).toMatchObject({ moduleColor: '#2a1e16', eyePupilColor: null });
    expect(follow()).toBeChecked();
    expect(field('pupil')).toHaveValue('#2a1e16');
  });

  it.each(['#000', '000000', '#000000'])(
    'AC-03: while following, confirming %j — the shown module color — changes nothing',
    async (text) => {
      const user = setup();
      await typeAndEnter(user, 'pupil', text);

      expect(onStyleChange).not.toHaveBeenCalled();
      expect(follow()).toBeChecked();
      expect(field('pupil')).toHaveValue('#000000');
      expect(slot('pupil')).toHaveTextContent('');
    },
  );

  it('AC-03: while following, a swatch of the module color makes it custom', async () => {
    const user = setup('#2a1e16', '#ffffff');
    await user.click(radio('pupil', 'Espresso #2a1e16'));

    expect(lastStyle()?.eyePupilColor).toBe('#2a1e16');
    expect(checkedNames('pupil')).toEqual(['#2a1e16']);
  });

  it('AC-03: choosing "Same as module color" again discards typed text and its explanation', async () => {
    const user = setup();
    await typeAndEnter(user, 'pupil', 'orange');
    expect(slot('pupil')).toHaveTextContent(FORMAT);

    await user.click(follow());

    expect(field('pupil')).toHaveValue('#000000');
    expect(slot('pupil')).toHaveTextContent('');
    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it.each(['#FFFFFF', 'fff'])(
    'AC-04: a typed pupil %j equal to the background is refused next to the pupil field',
    async (text) => {
      const user = setup('#000000', '#ffffff', '#c8553d');
      await typeAndEnter(user, 'pupil', text);

      expect(onStyleChange).not.toHaveBeenCalled();
      expect(slot('pupil')).toHaveTextContent(PUPIL_BG);
      expect(slot('pupil')).not.toHaveTextContent(SAME);
      expect(field('pupil')).not.toHaveAttribute('aria-invalid');
      expect(field('pupil')).toHaveValue(text); // the refused text stays for correction
      expect(checkedNames('pupil')).toEqual([]);
    },
  );

  it('AC-04: a pupil swatch equal to the background is refused; the check stays on the applied option', async () => {
    const user = setup('#000000', '#9a3b12');
    await user.click(radio('pupil', 'Rust #9a3b12'));

    expect(onStyleChange).not.toHaveBeenCalled();
    expect(slot('pupil')).toHaveTextContent(PUPIL_BG);
    expect(follow()).toBeChecked();
  });

  it('AC-04: a background equal to the custom pupil is refused next to the background field', async () => {
    const user = setup('#000000', '#ffffff', '#c8553d');
    await typeAndEnter(user, 'background', '#C8553D');

    expect(onStyleChange).not.toHaveBeenCalled();
    expect(slot('background')).toHaveTextContent(PUPIL_BG);
    expect(slot('pupil')).toHaveTextContent('');
    expect(field('background')).not.toHaveAttribute('aria-invalid');
  });

  it('AC-04: a background breaking both invariants shows only the module/background explanation', async () => {
    const user = setup('#2a1e16', '#ffffff', '#2a1e16');
    await typeAndEnter(user, 'background', '#2a1e16');

    expect(slot('background')).toHaveTextContent(SAME);
    expect(slot('background')).not.toHaveTextContent(PUPIL_BG);
  });

  it('AC-04: the pupil explanation goes with a successful change of the pupil color', async () => {
    const user = setup('#000000', '#ffffff', '#c8553d');
    await typeAndEnter(user, 'background', '#c8553d');
    expect(slot('background')).toHaveTextContent(PUPIL_BG);

    await user.click(radio('pupil', 'Plum #4b2a4f'));

    expect(slot('background')).toHaveTextContent('');
  });

  it('AC-04: the pupil explanation goes with a successful background change', async () => {
    const user = setup('#000000', '#ffffff', '#c8553d');
    await typeAndEnter(user, 'pupil', '#ffffff');
    expect(slot('pupil')).toHaveTextContent(PUPIL_BG);

    await user.click(radio('background', 'Cream #fff6dc'));

    expect(slot('pupil')).toHaveTextContent('');
  });

  it('AC-04: while following, a module color change clears the pupil explanation', async () => {
    const user = setup();
    await user.click(radio('pupil', 'Rust #9a3b12')); // custom
    await user.click(follow()); // following again
    await typeAndEnter(user, 'pupil', '#ffffff');
    expect(slot('pupil')).toHaveTextContent(PUPIL_BG);

    await user.click(radio('module', 'Olive #4a5a1c'));

    expect(slot('pupil')).toHaveTextContent('');
  });

  it('AC-04: a module color change does not clear the explanation of a custom pupil', async () => {
    const user = setup('#000000', '#ffffff', '#c8553d');
    await typeAndEnter(user, 'background', '#c8553d');

    await user.click(radio('module', 'Olive #4a5a1c'));

    expect(slot('background')).toHaveTextContent(PUPIL_BG);
  });

  it('AC-04: a passing match while dragging the pupil picker is skipped silently; a finished one is refused', () => {
    setup('#000000', '#ffffff', '#c8553d');

    fireEvent.input(picker('pupil'), { target: { value: '#ffffff' } });
    expect(onStyleChange).not.toHaveBeenCalled();
    expect(slot('pupil')).toHaveTextContent('');

    fireEvent.input(picker('pupil'), { target: { value: '#123456' } });
    expect(lastStyle()?.eyePupilColor).toBe('#123456');

    fireEvent.change(picker('pupil'), { target: { value: '#ffffff' } });
    expect(slot('pupil')).toHaveTextContent(PUPIL_BG);
    expect(picker('pupil')).toHaveValue('#123456');
  });

  it('AC-04: "orange" in the pupil field explains the format and marks the field invalid', async () => {
    const user = setup();
    await typeAndEnter(user, 'pupil', 'orange');

    expect(slot('pupil')).toHaveTextContent(FORMAT);
    expect(field('pupil')).toHaveAttribute('aria-invalid', 'true');
    expect(field('pupil')).toHaveValue('orange');
  });

  it('AC-06: Swap keeps a custom pupil that differs from the old module color', async () => {
    const user = setup('#000000', '#ffffff', '#c8553d');
    await user.click(button('Swap colors'));

    expect(lastStyle()).toMatchObject({
      moduleColor: '#ffffff',
      backgroundColor: '#000000',
      eyePupilColor: '#c8553d',
    });
    expect(field('pupil')).toHaveValue('#c8553d');
  });

  it('AC-06: Swap returns a custom pupil equal to the old module color to following, silently', async () => {
    const user = setup('#000000', '#ffffff', '#000000');
    await user.click(button('Swap colors'));

    expect(lastStyle()).toMatchObject({ moduleColor: '#ffffff', eyePupilColor: null });
    expect(follow()).toBeChecked();
    expect(field('pupil')).toHaveValue('#ffffff');
    for (const t of ['module', 'background', 'pupil'] as const) {
      expect(slot(t)).toHaveTextContent('');
    }

    await user.click(button('Swap colors'));
    expect(lastStyle()).toMatchObject({ moduleColor: '#000000', eyePupilColor: null });
    expect(field('pupil')).toHaveValue('#000000');
  });

  it('AC-06: a following pupil takes the new module color after Swap', async () => {
    const user = setup('#2a1e16', '#fde8d7');
    await user.click(button('Swap colors'));

    expect(lastStyle()?.eyePupilColor).toBeNull();
    expect(field('pupil')).toHaveValue('#fde8d7');
  });

  it('AC-07: Reset applies a valid typed pupil code first, then returns the pupil to following', async () => {
    const user = setup('#2a1e16', '#fde8d7', '#c8553d');
    await user.clear(field('pupil'));
    await user.type(field('pupil'), '#7a1f2b');
    await user.click(button('Reset colors'));

    const calls = onStyleChange.mock.calls.map(([style]) => style.eyePupilColor);
    expect(calls).toEqual(['#7a1f2b', null]);
    expect(lastStyle()).toMatchObject({
      moduleColor: '#000000',
      backgroundColor: '#ffffff',
      eyePupilColor: null,
    });
    expect(follow()).toBeChecked();
    expect(field('pupil')).toHaveValue('#000000');
  });

  it('AC-07: Reset dispatches when only the pupil color changes', async () => {
    const user = setup('#000000', '#ffffff', '#c8553d');
    await user.click(button('Reset colors'));

    expect(onStyleChange).toHaveBeenCalledTimes(1);
    expect(lastStyle()?.eyePupilColor).toBeNull();
  });

  it('AC-07: Reset on standard colors discards the pupil text and explanation without dispatching', async () => {
    const user = setup();
    await typeAndEnter(user, 'pupil', 'orange');
    await user.click(button('Reset colors'));

    expect(onStyleChange).not.toHaveBeenCalled();
    expect(field('pupil')).toHaveValue('#000000');
    expect(slot('pupil')).toHaveTextContent('');
  });

  it('AC-07: Swap discards every explanation, including the pupil one', async () => {
    const user = setup('#000000', '#ffffff', '#c8553d');
    await typeAndEnter(user, 'background', '#c8553d');
    await user.click(button('Swap colors'));

    for (const t of ['module', 'background', 'pupil'] as const) {
      expect(slot(t)).toHaveTextContent('');
    }
  });

  it('AC-07: Reset and Swap do not touch the shapes', async () => {
    render(
      <Harness
        initial={{
          ...DEFAULT_STYLE,
          dotShape: 'circle',
          eyeFrameShape: 'rounded',
          eyePupilShape: 'circle',
          eyePupilColor: '#c8553d' as HexColor,
        }}
      />,
    );
    const user = userEvent.setup();
    await user.click(button('Swap colors'));
    await user.click(button('Reset colors'));

    for (const [style] of onStyleChange.mock.calls) {
      expect(style).toMatchObject({
        dotShape: 'circle',
        eyeFrameShape: 'rounded',
        eyePupilShape: 'circle',
      });
    }
  });
});

describe('ColorSettings — interim and finished changes (readability-warning ADR-0003)', () => {
  type Options = { readonly interim?: boolean } | undefined;
  const calls: { style: StyleSettings; options: Options }[] = [];
  afterEach(() => {
    calls.length = 0;
  });

  function TrackingHarness({ initial }: { initial: StyleSettings }) {
    const [style, setStyle] = useState(initial);
    return (
      <ColorSettings
        style={style}
        onStyleChange={(next, options?: Options) => {
          calls.push({ style: next, options });
          setStyle(next);
        }}
      />
    );
  }

  function start(moduleColor = '#000000', backgroundColor = '#ffffff') {
    const initial: StyleSettings = {
      ...DEFAULT_STYLE,
      moduleColor: moduleColor as HexColor,
      backgroundColor: backgroundColor as HexColor,
    };
    render(<TrackingHarness initial={initial} />);
    return { initial, user: userEvent.setup() };
  }

  const finished = (options: Options) => options?.interim !== true;

  it('a picker drag (input) reports an interim change', () => {
    start();
    fireEvent.input(picker('module'), { target: { value: '#fbe1e1' } });

    expect(calls).toHaveLength(1);
    expect(calls[0]?.style.moduleColor).toBe('#fbe1e1');
    expect(calls[0]?.options).toEqual({ interim: true });
  });

  it('a drag over several colors, finished on the last one, reports interims then one finished change', () => {
    start();
    // A browser always fires `input` for the final value before `change`.
    fireEvent.input(picker('module'), { target: { value: '#fbe1e1' } });
    fireEvent.input(picker('module'), { target: { value: '#f0c0c0' } });
    fireEvent.change(picker('module'), { target: { value: '#f0c0c0' } });

    expect(calls.map((call) => [call.style.moduleColor, finished(call.options)])).toEqual([
      ['#fbe1e1', false],
      ['#f0c0c0', false],
      ['#f0c0c0', true],
    ]);
    expect(calls[2]?.style).toBe(calls[1]?.style);
  });

  it('drag then finish on the dragged color reports a finished change with the same style object', () => {
    start();
    fireEvent.input(picker('module'), { target: { value: '#fbe1e1' } });
    const dragged = calls[0]?.style;
    fireEvent.change(picker('module'), { target: { value: '#fbe1e1' } });

    expect(calls).toHaveLength(2);
    expect(calls[1]?.style).toBe(dragged);
    expect(finished(calls[1]?.options)).toBe(true);
  });

  it('finishing the picker on the applied color, with no drag, reports the same style object', () => {
    const { initial } = start();
    fireEvent.change(picker('module'), { target: { value: '#000000' } });

    expect(calls).toHaveLength(1);
    expect(calls[0]?.style).toBe(initial);
    expect(finished(calls[0]?.options)).toBe(true);
  });

  it('finishing the picker on a refused color reports the same style object and explains it', () => {
    const { initial } = start('#2a1e16', '#ffffff');
    fireEvent.input(picker('background'), { target: { value: '#2a1e16' } });
    fireEvent.change(picker('background'), { target: { value: '#2a1e16' } });

    expect(calls).toHaveLength(1);
    expect(calls[0]?.style).toBe(initial);
    expect(finished(calls[0]?.options)).toBe(true);
    expect(slot('background')).toHaveTextContent(SAME);
  });

  it('a passing refused color while dragging is still skipped silently', () => {
    start('#2a1e16', '#ffffff');
    fireEvent.input(picker('background'), { target: { value: '#2a1e16' } });

    expect(calls).toHaveLength(0);
  });

  it('swatches, hex codes, swap and reset report finished changes without options', async () => {
    const { user } = start();
    await user.click(radio('module', 'Rust #9a3b12'));
    await typeAndEnter(user, 'background', '#fcd5b5');
    await user.click(screen.getByRole('button', { name: 'Swap colors' }));
    await user.click(screen.getByRole('button', { name: 'Reset colors' }));

    expect(calls).toHaveLength(4);
    for (const call of calls) expect(call.options).toBeUndefined();
  });
});
