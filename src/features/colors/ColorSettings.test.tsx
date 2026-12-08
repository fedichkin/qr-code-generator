import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_STYLE, type HexColor, type StyleSettings } from '@/core/style';
import { ColorSettings } from './index';

const FORMAT = 'Enter 3 or 6 hex digits, with or without #, like #ff6633.';
const SAME = 'Module and background colors must be different.';
const GROUP = { module: 'Module color', background: 'Background color' } as const;
type Target = keyof typeof GROUP;

const onStyleChange = vi.fn<(style: StyleSettings) => void>();

afterEach(() => {
  // The invariant holds for every style the feature ever hands up (ADR-0001).
  for (const [style] of onStyleChange.mock.calls) {
    expect(style.moduleColor.toLowerCase()).not.toBe(style.backgroundColor.toLowerCase());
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

function setup(moduleColor = '#000000', backgroundColor = '#ffffff') {
  render(
    <Harness
      initial={{
        ...DEFAULT_STYLE,
        moduleColor: moduleColor as HexColor,
        backgroundColor: backgroundColor as HexColor,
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
  it('renders a Colors section with the two color groups', () => {
    setup();
    const section = screen.getByRole('region', { name: 'Colors' });
    expect(within(section).getByRole('heading', { level: 2, name: 'Colors' })).toBeInTheDocument();
    const groups = within(section).getAllByRole('group');
    expect(groups).toHaveLength(2);
    expect(groups[0]).toHaveAccessibleName('Module color');
    expect(groups[1]).toHaveAccessibleName('Background color');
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
    expect(onStyleChange).not.toHaveBeenCalled();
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

  it('offers Reset colors and Swap colors after the two groups, in Tab order', () => {
    setup();
    const background = screen.getByRole('group', { name: 'Background color' });
    for (const name of ['Reset colors', 'Swap colors'] as const) {
      expect(button(name)).toHaveAttribute('type', 'button');
      expect(
        background.compareDocumentPosition(button(name)) & Node.DOCUMENT_POSITION_FOLLOWING,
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
    const user = setup();
    await user.clear(field('background'));
    await user.type(field('background'), 'orang');
    await user.tab();
    expect(button('Reset colors')).toHaveFocus();
    expect(slot('background')).toHaveTextContent(FORMAT);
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
