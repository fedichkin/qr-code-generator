import { useId } from 'react';
import {
  EYE_FRAME_SHAPES,
  EYE_PUPIL_SHAPES,
  isEyeFrameShape,
  isEyePupilShape,
  type StyleSettings,
} from '@/core/style';
import { ShapeOptions } from '@/shared/ui/ShapeOptions';
import styles from './EyeShapeSettings.module.css';
import { EyeThumbnail } from './EyeThumbnail';
import { FRAME_LABELS, PUPIL_LABELS } from './labels';

export interface EyeShapeSettingsProps {
  readonly style: StyleSettings;
  /** Only ever called with one eye shape changed, to a value that passed its guard (sad §5). */
  readonly onStyleChange: (style: StyleSettings) => void;
}

/**
 * The Corner eyes block (screens.md SCR-01): a «Frame shape» group over `EYE_FRAME_SHAPES` and a
 * «Pupil shape» group over `EYE_PUPIL_SHAPES`. A group with a single option is not rendered
 * (AC-09/AC-10). No local state — the applied shapes come down in `style`.
 */
export function EyeShapeSettings({ style, onStyleChange }: EyeShapeSettingsProps) {
  const headingId = useId();

  // The trust boundary (spec §6.1): a value outside the set is silently ignored.
  const chooseFrame = (value: string) => {
    if (!isEyeFrameShape(value) || value === style.eyeFrameShape) return;
    onStyleChange({ ...style, eyeFrameShape: value });
  };
  const choosePupil = (value: string) => {
    if (!isEyePupilShape(value) || value === style.eyePupilShape) return;
    onStyleChange({ ...style, eyePupilShape: value });
  };

  return (
    <section className={styles.root} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        Corner eyes
      </h2>
      <div className={styles.groups}>
        {EYE_FRAME_SHAPES.length > 1 && (
          <ShapeOptions
            legend="Frame shape"
            headingLevel={3}
            values={EYE_FRAME_SHAPES}
            selected={style.eyeFrameShape}
            renderThumbnail={(shape) => <EyeThumbnail part="frame" shape={shape} />}
            label={(shape) => FRAME_LABELS[shape]}
            onChoose={chooseFrame}
          />
        )}
        {EYE_PUPIL_SHAPES.length > 1 && (
          <ShapeOptions
            legend="Pupil shape"
            headingLevel={3}
            values={EYE_PUPIL_SHAPES}
            selected={style.eyePupilShape}
            renderThumbnail={(shape) => <EyeThumbnail part="pupil" shape={shape} />}
            label={(shape) => PUPIL_LABELS[shape]}
            onChoose={choosePupil}
          />
        )}
      </div>
    </section>
  );
}
