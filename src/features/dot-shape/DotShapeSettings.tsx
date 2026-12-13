import { DOT_SHAPES, isDotShape, type StyleSettings } from '@/core/style';
import { ShapeOptions } from '@/shared/ui/ShapeOptions';
import { SHAPE_LABELS } from './labels';
import { ShapeThumbnail } from './ShapeThumbnail';

export interface DotShapeSettingsProps {
  readonly style: StyleSettings;
  /** Only ever called with a `dotShape` that passed `isDotShape` (sad §5). */
  readonly onStyleChange: (style: StyleSettings) => void;
}

/**
 * The Dot shape block (screens.md SCR-01): one radio group over `DOT_SHAPES`, each card a thumbnail
 * and a visible name. No local state — the applied shape comes down in `style`.
 */
export function DotShapeSettings({ style, onStyleChange }: DotShapeSettingsProps) {
  const choose = (value: string) => {
    // The trust boundary (spec §6.1): a value outside the set is silently ignored.
    if (!isDotShape(value) || value === style.dotShape) return;
    onStyleChange({ ...style, dotShape: value });
  };

  return (
    <ShapeOptions
      legend="Dot shape"
      values={DOT_SHAPES}
      selected={style.dotShape}
      renderThumbnail={(shape) => <ShapeThumbnail shape={shape} />}
      label={(shape) => SHAPE_LABELS[shape]}
      onChoose={choose}
    />
  );
}
