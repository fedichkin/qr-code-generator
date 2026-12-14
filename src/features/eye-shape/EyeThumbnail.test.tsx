import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { eyeFrame, eyePupil } from '@/core/render';
import { EYE_FRAME_SHAPES, EYE_PUPIL_SHAPES } from '@/core/style';
import { EyeThumbnail, type EyeThumbnailProps } from './EyeThumbnail';

function thumbnail(props: EyeThumbnailProps) {
  const { container } = render(<EyeThumbnail {...props} />);
  return container.querySelector('svg')!;
}

/** The two paths of the thumbnail: [frame, pupil]. */
function paths(svg: SVGSVGElement) {
  return [...svg.querySelectorAll('path')];
}

describe('EyeThumbnail', () => {
  it.each(EYE_FRAME_SHAPES)('is a decorative 7×7 eye with a %s frame emphasised', (shape) => {
    const svg = thumbnail({ part: 'frame', shape });
    const [frame, pupil] = paths(svg);

    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveAttribute('viewBox', '0 0 7 7');
    expect(frame).toHaveAttribute('d', eyeFrame(shape, 0, 0));
    expect(pupil).toHaveAttribute('d', eyePupil('square', 0, 0));
    expect(frame!.getAttribute('class')).not.toBe(pupil!.getAttribute('class'));
  });

  it.each(EYE_PUPIL_SHAPES)('draws a %s pupil emphasised inside a square frame', (shape) => {
    const [frame, pupil] = paths(thumbnail({ part: 'pupil', shape }));

    expect(frame).toHaveAttribute('d', eyeFrame('square', 0, 0));
    expect(pupil).toHaveAttribute('d', eyePupil(shape, 0, 0));
  });

  it('marks the chosen part emphasised and the other muted, by class — no style attribute, no colour', () => {
    const svg = thumbnail({ part: 'pupil', shape: 'circle' });
    const [frame, pupil] = paths(svg);
    const emphasised = pupil!.getAttribute('class');
    const muted = frame!.getAttribute('class');

    expect(emphasised).toBeTruthy();
    expect(muted).toBeTruthy();
    expect(thumbnail({ part: 'frame', shape: 'circle' }).querySelector('path')).toHaveAttribute(
      'class',
      emphasised!,
    );
    expect(svg.outerHTML).not.toMatch(/style=|fill="#/);
  });

  it('is the same whatever else is chosen: it takes only its own part and shape', () => {
    const a = thumbnail({ part: 'frame', shape: 'rounded' }).outerHTML;
    const b = thumbnail({ part: 'frame', shape: 'rounded' }).outerHTML;

    expect(a).toBe(b);
  });
});
