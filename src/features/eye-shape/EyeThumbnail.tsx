import { eyeFrame, eyePupil } from '@/core/render';
import type { EyeFrameShape, EyePupilShape } from '@/core/style';
import styles from './EyeThumbnail.module.css';

export type EyeThumbnailProps =
  | { readonly part: 'frame'; readonly shape: EyeFrameShape }
  | { readonly part: 'pupil'; readonly shape: EyePupilShape };

/**
 * A decorative thumbnail of one corner eye (sad §8 «Мініатюри форм очей»): a 7×7 eye with the
 * geometry of `src/core/render/shapes.ts`. The part its group chooses is drawn in `shape` and
 * emphasised; the other part stays square and muted. It takes nothing else, so it never depends on
 * the visitor's other choices or colours. Coloured by UI tokens through classes, never `style=`.
 */
export function EyeThumbnail(props: EyeThumbnailProps) {
  const frame = props.part === 'frame' ? props.shape : 'square';
  const pupil = props.part === 'pupil' ? props.shape : 'square';
  return (
    <svg className={styles.thumbnail} viewBox="0 0 7 7" aria-hidden="true">
      <path
        className={props.part === 'frame' ? styles.emphasised : styles.muted}
        d={eyeFrame(frame, 0, 0)}
      />
      <path
        className={props.part === 'pupil' ? styles.emphasised : styles.muted}
        d={eyePupil(pupil, 0, 0)}
      />
    </svg>
  );
}
