import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_STYLE,
  type EyeFrameShape,
  type EyePupilShape,
  type HexColor,
  type StyleSettings,
} from '@/core/style';
import { eyeFrame, eyePupil } from '@/core/render';
import { EyeShapeSettings } from './index';

const STYLE: StyleSettings = {
  ...DEFAULT_STYLE,
  moduleColor: '#2a1e16' as HexColor,
  backgroundColor: '#fde8d7' as HexColor,
  eyePupilColor: '#c8553d' as HexColor,
  dotShape: 'circle',
};

function renderSettings(
  eyeFrameShape: EyeFrameShape = 'square',
  eyePupilShape: EyePupilShape = 'square',
) {
  const onStyleChange = vi.fn();
  const style = { ...STYLE, eyeFrameShape, eyePupilShape };
  const view = render(<EyeShapeSettings style={style} onStyleChange={onStyleChange} />);
  const frame = within(screen.getByRole('group', { name: 'Frame shape' }));
  const pupil = within(screen.getByRole('group', { name: 'Pupil shape' }));
  return { onStyleChange, frame, pupil, view, style };
}

type Scoped = ReturnType<typeof renderSettings>['frame'];

const values = (group: Scoped) =>
  group.getAllByRole<HTMLInputElement>('radio').map((radio) => radio.value);
const checked = (group: Scoped) =>
  group
    .getAllByRole<HTMLInputElement>('radio')
    .filter((radio) => radio.checked)
    .map((radio) => radio.value);

describe('EyeShapeSettings', () => {
  it('is a "Corner eyes" region with h3 groups "Frame shape" then "Pupil shape"', () => {
    renderSettings();
    const region = screen.getByRole('region', { name: 'Corner eyes' });

    expect(
      within(region).getByRole('heading', { level: 2, name: 'Corner eyes' }),
    ).toBeInTheDocument();
    expect(
      within(region)
        .getAllByRole('heading', { level: 3 })
        .map((heading) => heading.textContent),
    ).toEqual(['Frame shape', 'Pupil shape']);
    expect(
      within(region)
        .getAllByRole('group')
        .map((g) => g.getAttribute('class') !== null),
    ).toHaveLength(2);
  });

  it('offers Square, Rounded, Circle in each group, named by visible labels, in separate radio groups', () => {
    const { frame, pupil } = renderSettings();

    for (const group of [frame, pupil]) {
      expect(values(group)).toEqual(['square', 'rounded', 'circle']);
      for (const name of ['Square', 'Rounded', 'Circle']) {
        expect(group.getByRole('radio', { name })).toBeInTheDocument();
      }
    }
    const frameName = frame.getAllByRole<HTMLInputElement>('radio')[0]!.name;
    const pupilName = pupil.getAllByRole<HTMLInputElement>('radio')[0]!.name;
    expect(frameName).not.toBe(pupilName);
  });

  it('checks the applied frame and pupil shapes', () => {
    const { frame, pupil } = renderSettings('circle', 'rounded');

    expect(checked(frame)).toEqual(['circle']);
    expect(checked(pupil)).toEqual(['rounded']);
  });

  it('a frame choice sends up the same style with only eyeFrameShape changed', async () => {
    const { frame, onStyleChange, style } = renderSettings();

    await userEvent.click(frame.getByRole('radio', { name: 'Circle' }));

    expect(onStyleChange).toHaveBeenCalledTimes(1);
    expect(onStyleChange).toHaveBeenCalledWith({ ...style, eyeFrameShape: 'circle' });
  });

  it('a pupil choice sends up the same style with only eyePupilShape changed', async () => {
    const { pupil, onStyleChange, style } = renderSettings('circle');

    await userEvent.click(pupil.getByText('Rounded'));

    expect(onStyleChange).toHaveBeenCalledTimes(1);
    expect(onStyleChange).toHaveBeenCalledWith({ ...style, eyePupilShape: 'rounded' });
  });

  it('an arrow key in a group chooses the next shape of that group', async () => {
    const { pupil, onStyleChange, style } = renderSettings();

    pupil.getByRole('radio', { name: 'Square' }).focus();
    await userEvent.keyboard('{ArrowDown}');

    expect(onStyleChange).toHaveBeenCalledWith({ ...style, eyePupilShape: 'rounded' });
  });

  it('choosing the shape already applied sends nothing', async () => {
    const { frame, onStyleChange } = renderSettings('rounded');

    await userEvent.click(frame.getByText('Rounded'));

    expect(onStyleChange).not.toHaveBeenCalled();
  });

  it.each(['triangle', 'Circle', 'circle" onload="'])(
    'ignores a tampered value %j silently and keeps the check on the applied shape',
    (tampered) => {
      const { frame, pupil, onStyleChange, view } = renderSettings();

      for (const group of [frame, pupil]) {
        const radio = group.getByRole<HTMLInputElement>('radio', { name: 'Circle' });
        radio.value = tampered;
        fireEvent.click(radio);
      }

      expect(onStyleChange).not.toHaveBeenCalled();
      expect(checked(frame)).toEqual(['square']);
      expect(view.container).not.toHaveTextContent(/error|invalid/i);
    },
  );

  it('draws each frame card with that frame and each pupil card with that pupil', () => {
    const { frame, pupil } = renderSettings();
    const thumbnailPaths = (group: Scoped, value: string) => {
      const radio = group.getAllByRole<HTMLInputElement>('radio').find((r) => r.value === value)!;
      const svg = document.querySelector(`label[for="${radio.id}"] svg`)!;
      return [...svg.querySelectorAll('path')].map((path) => path.getAttribute('d'));
    };

    for (const shape of ['square', 'rounded', 'circle'] as const) {
      expect(thumbnailPaths(frame, shape)).toEqual([
        eyeFrame(shape, 0, 0),
        eyePupil('square', 0, 0),
      ]);
      expect(thumbnailPaths(pupil, shape)).toEqual([
        eyeFrame('square', 0, 0),
        eyePupil(shape, 0, 0),
      ]);
    }
  });

  it('keeps every thumbnail the same whatever the colours and the other shapes', () => {
    const first = renderSettings('square', 'square').view.container.querySelectorAll('svg');
    const before = [...first].map((svg) => svg.outerHTML);
    document.body.innerHTML = '';

    const onStyleChange = vi.fn();
    const { container } = render(
      <EyeShapeSettings
        style={{
          ...DEFAULT_STYLE,
          moduleColor: '#ffffff' as HexColor,
          backgroundColor: '#000000' as HexColor,
          dotShape: 'rounded',
          eyeFrameShape: 'circle',
          eyePupilShape: 'circle',
        }}
        onStyleChange={onStyleChange}
      />,
    );

    expect([...container.querySelectorAll('svg')].map((svg) => svg.outerHTML)).toEqual(before);
  });
});
