import { useId, useState } from 'react';
import {
  BACKGROUND_SWATCHES,
  MODULE_SWATCHES,
  SAME_COLORS,
  applyColor,
  parseHexColor,
  resetColors,
  swapColors,
  type ColorTarget,
} from '@/core/colors';
import type { HexColor, StyleSettings } from '@/core/style';
import { ColorField } from './ColorField';
import styles from './ColorSettings.module.css';
import type { ColorMessage } from './messages';
import { COMMITS_DRAFTS_ITSELF } from './useCommitOnOutsidePointer';

export interface ColorSettingsProps {
  readonly style: StyleSettings;
  /** Only ever called with a style made by `applyColor` / `swapColors` / `resetColors` (ADR-0001). */
  readonly onStyleChange: (style: StyleSettings) => void;
}

interface FieldState {
  /** Unapplied hex text; `null` → the field shows the applied color. */
  readonly draft: string | null;
  /** The draft was already committed and refused: committing it again does nothing. */
  readonly settled: boolean;
  readonly message: ColorMessage | null;
  /** Bumped with every message, so a repeated identical refusal is announced again. */
  readonly messageKey: number;
}

/** The two fields this block shows today; the pupil field arrives with eye-style T6. */
type PairTarget = Exclude<ColorTarget, 'pupil'>;
type Fields = Readonly<Record<PairTarget, FieldState>>;
type Source = 'typed' | 'swatch' | 'picker';

const CLEAN: FieldState = { draft: null, settled: false, message: null, messageKey: 0 };
const TARGETS: readonly PairTarget[] = ['module', 'background'];
const COLOR = { module: 'moduleColor', background: 'backgroundColor' } as const;

const GROUP = {
  module: { legend: 'Module color', pickerLabel: 'Pick module color', swatches: MODULE_SWATCHES },
  background: {
    legend: 'Background color',
    pickerLabel: 'Pick background color',
    swatches: BACKGROUND_SWATCHES,
  },
} as const;

/**
 * The Colors block (screens.md SCR-01): two color fields and the local state of their unapplied
 * text and explanations. Every attempt goes through core, so only a valid style goes up.
 */
export function ColorSettings({ style, onStyleChange }: ColorSettingsProps) {
  const headingId = useId();
  const [fields, setFields] = useState<Fields>({ module: CLEAN, background: CLEAN });

  const withMessage = (state: FieldState, message: ColorMessage): FieldState => ({
    ...state,
    message,
    messageKey: state.messageKey + 1,
  });

  /** Applies `color` to `target`; returns the new style, or `null` when it was refused. */
  function tryApply(
    target: PairTarget,
    color: HexColor,
    source: Source,
    base: StyleSettings = style,
  ): StyleSettings | null {
    const result = applyColor(base, target, color);
    if (!result.ok) {
      setFields((current) => {
        const own = current[target];
        // A swatch or the picker discards typed text and its format explanation (one-slot rule).
        const base =
          source === 'typed' ? { ...own, settled: true } : { ...own, draft: null, settled: false };
        return { ...current, [target]: withMessage(base, SAME_COLORS) };
      });
      return null;
    }
    // Success: this field's text and explanation go. The pair explanation in the other field goes
    // only with a real change — choosing the applied color again changes nothing (slot rule 3).
    const changed = result.value[COLOR[target]] !== base[COLOR[target]];
    setFields((current) => {
      const next = { ...current };
      for (const t of TARGETS) {
        if (t === target) next[t] = { ...CLEAN, messageKey: current[t].messageKey };
        else if (changed && current[t].message === SAME_COLORS) {
          next[t] = { ...current[t], message: null };
        }
      }
      return next;
    });
    if (changed) onStyleChange(result.value);
    return result.value;
  }

  /**
   * Finishes typing in `target` (Enter, blur, outside pointerdown). Idempotent for blur and
   * pointerdown; an `explicit` Enter retries a refused text — the other color may have changed
   * since (AC-02), and AC-05 only forbids applying it on its own.
   */
  function commitDraft(
    target: PairTarget,
    base: StyleSettings = style,
    explicit = false,
  ): StyleSettings | null {
    const { draft, settled } = fields[target];
    if (draft === null || (settled && !explicit)) return null;
    if (draft.trim() === '') {
      setFields((current) => {
        const own = current[target];
        const message = own.message === SAME_COLORS ? own.message : null;
        return { ...current, [target]: { ...own, draft: null, settled: false, message } };
      });
      return null;
    }
    const parsed = parseHexColor(draft);
    if (!parsed.ok) {
      setFields((current) => ({
        ...current,
        [target]: withMessage({ ...current[target], settled: true }, 'invalid-hex'),
      }));
      return null;
    }
    return tryApply(target, parsed.value, 'typed', base);
  }

  /**
   * Reset / Swap: a valid typed code is applied first, as leaving the field (AC-02, ADR-0002) —
   * the `style` prop is still the old one inside this handler, so the committed style is the base.
   * Then all unapplied text and explanations go.
   */
  function act(action: (style: StyleSettings) => StyleSettings) {
    let base = style;
    for (const target of TARGETS) base = commitDraft(target, base) ?? base;
    const next = action(base);
    // An unchanged pair is not a change: it must not clear the download status line (F8).
    if (TARGETS.some((target) => next[COLOR[target]] !== base[COLOR[target]])) {
      onStyleChange(next);
    }
    setFields((current) => ({
      module: { ...CLEAN, messageKey: current.module.messageKey },
      background: { ...CLEAN, messageKey: current.background.messageKey },
    }));
  }

  /** A drag in the system picker: a matching color is skipped silently (AC-05). */
  function pickerInput(target: PairTarget, value: string) {
    const parsed = parseHexColor(value);
    if (parsed.ok && applyColor(style, target, parsed.value).ok) {
      tryApply(target, parsed.value, 'picker');
    }
  }

  function pickerChange(target: PairTarget, value: string) {
    const parsed = parseHexColor(value);
    if (parsed.ok) tryApply(target, parsed.value, 'picker');
  }

  return (
    <section className={styles.root} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.title}>
        Colors
      </h2>
      <div className={styles.groups}>
        {TARGETS.map((target) => (
          <ColorField
            key={target}
            {...GROUP[target]}
            applied={style[COLOR[target]]}
            draft={fields[target].draft}
            message={fields[target].message}
            messageKey={fields[target].messageKey}
            onSwatch={(color) => tryApply(target, color, 'swatch')}
            onPickerInput={(value) => pickerInput(target, value)}
            onPickerChange={(value) => pickerChange(target, value)}
            onDraftChange={(text) =>
              setFields((current) => ({
                ...current,
                [target]: { ...current[target], draft: text, settled: false },
              }))
            }
            onCommit={(explicit) => commitDraft(target, style, explicit)}
          />
        ))}
      </div>
      {/* `act` commits both drafts before acting, so the outside-pointer commit stays out (F3). */}
      <div className={styles.actions}>
        <button
          type="button"
          className={styles.button}
          {...{ [COMMITS_DRAFTS_ITSELF]: '' }}
          onClick={() => act(resetColors)}
        >
          Reset colors
        </button>
        <button
          type="button"
          className={styles.button}
          {...{ [COMMITS_DRAFTS_ITSELF]: '' }}
          onClick={() => act(swapColors)}
        >
          Swap colors
        </button>
      </div>
    </section>
  );
}
