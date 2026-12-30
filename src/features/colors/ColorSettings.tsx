import { useState } from 'react';
import {
  BACKGROUND_SWATCHES,
  MODULE_SWATCHES,
  PUPIL_BACKGROUND,
  PUPIL_SWATCHES,
  SAME_COLORS,
  applyColor,
  followModuleColor,
  parseHexColor,
  resetColors,
  swapColors,
  type ColorTarget,
} from '@/core/colors';
import type { HexColor, StyleSettings } from '@/core/style';
import { Button } from '@/shared/ui/Button';
import { ColorField } from './ColorField';
import styles from './ColorSettings.module.css';
import type { ColorMessage } from './messages';
import { SAME_AS_MODULE } from './summary';
import { COMMITS_DRAFTS_ITSELF } from './useCommitOnOutsidePointer';

/** How a style change was made (readability-warning ADR-0003). */
export interface StyleChangeOptions {
  /** A drag in the system color picker: not a finished change. */
  readonly interim?: boolean;
}

export interface ColorSettingsProps {
  readonly style: StyleSettings;
  /**
   * Only ever called with a style made by `applyColor` / `swapColors` / `resetColors` /
   * `followModuleColor` (ADR-0001, eye-style ADR-0002) — or with the `style` prop itself, when a
   * finished picker choice changed nothing (readability-warning ADR-0003).
   */
  readonly onStyleChange: (style: StyleSettings, options?: StyleChangeOptions) => void;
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

type Fields = Readonly<Record<ColorTarget, FieldState>>;
type Source = 'typed' | 'swatch' | 'picker';

const CLEAN: FieldState = { draft: null, settled: false, message: null, messageKey: 0 };
const TARGETS: readonly ColorTarget[] = ['module', 'background', 'pupil'];
const ALL_CLEAN = (current: Fields): Fields => ({
  module: { ...CLEAN, messageKey: current.module.messageKey },
  background: { ...CLEAN, messageKey: current.background.messageKey },
  pupil: { ...CLEAN, messageKey: current.pupil.messageKey },
});

const GROUP = {
  module: { legend: 'Module color', pickerLabel: 'Pick module color', swatches: MODULE_SWATCHES },
  background: {
    legend: 'Background color',
    pickerLabel: 'Pick background color',
    swatches: BACKGROUND_SWATCHES,
  },
  pupil: { legend: 'Pupil color', pickerLabel: 'Pick pupil color', swatches: PUPIL_SWATCHES },
} as const;

/** The color each field shows: the pupil follows the module color while it is `null`. */
function shown(style: StyleSettings, target: ColorTarget): HexColor {
  switch (target) {
    case 'module':
      return style.moduleColor;
    case 'background':
      return style.backgroundColor;
    case 'pupil':
      return style.eyePupilColor ?? style.moduleColor;
  }
}

const same = (a: HexColor, b: HexColor) => a.toLowerCase() === b.toLowerCase();

/** Whether any of the three applied colors differs (the stored pupil, `null` included). */
function colorsChanged(a: StyleSettings, b: StyleSettings): boolean {
  return (
    a.moduleColor !== b.moduleColor ||
    a.backgroundColor !== b.backgroundColor ||
    a.eyePupilColor !== b.eyePupilColor
  );
}

/**
 * The explanations a successful change from `before` to `after` clears in the other fields
 * (screens.md SCR-01): the pair one goes with a real module or background change; the pupil one
 * with a change of the drawn pupil color or of the background.
 */
function clearedBy(before: StyleSettings, after: StyleSettings): Set<ColorMessage> {
  const cleared = new Set<ColorMessage>();
  if (
    before.moduleColor !== after.moduleColor ||
    before.backgroundColor !== after.backgroundColor
  ) {
    cleared.add(SAME_COLORS);
  }
  if (
    shown(before, 'pupil') !== shown(after, 'pupil') ||
    before.backgroundColor !== after.backgroundColor
  ) {
    cleared.add(PUPIL_BACKGROUND);
  }
  return cleared;
}

/**
 * The Colors block (screens.md SCR-01, eye-style SCR-01): three color fields — modules, background,
 * pupil — and the local state of their unapplied text and explanations. Every attempt goes through
 * core, so only a valid style goes up; this component only routes the error code to a slot.
 */
export function ColorSettings({ style, onStyleChange }: ColorSettingsProps) {
  const [fields, setFields] = useState<Fields>({ module: CLEAN, background: CLEAN, pupil: CLEAN });

  const withMessage = (state: FieldState, message: ColorMessage): FieldState => ({
    ...state,
    message,
    messageKey: state.messageKey + 1,
  });

  /** Clears this field's text and explanation, and the explanations a real change makes stale. */
  function settle(
    target: ColorTarget,
    before: StyleSettings,
    after: StyleSettings,
    interim = false,
  ) {
    const cleared = clearedBy(before, after);
    setFields((current) => {
      const next = { ...current };
      for (const t of TARGETS) {
        if (t === target) next[t] = { ...CLEAN, messageKey: current[t].messageKey };
        else if (current[t].message !== null && cleared.has(current[t].message)) {
          next[t] = { ...current[t], message: null };
        }
      }
      return next;
    });
    if (!colorsChanged(before, after)) return;
    if (interim) onStyleChange(after, { interim: true });
    else onStyleChange(after);
  }

  /** Applies `color` to `target`; returns the new style, or `null` when it was refused. */
  function tryApply(
    target: ColorTarget,
    color: HexColor,
    source: Source,
    base: StyleSettings = style,
    interim = false,
  ): StyleSettings | null {
    // Confirming the module color shown in a following pupil field changes nothing (AC-03); a
    // swatch or the picker of that color makes it custom.
    if (
      target === 'pupil' &&
      source === 'typed' &&
      base.eyePupilColor === null &&
      same(color, base.moduleColor)
    ) {
      settle(target, base, base);
      return base;
    }
    const result = applyColor(base, target, color);
    if (!result.ok) {
      const message: ColorMessage = result.error.code;
      setFields((current) => {
        const own = current[target];
        // A swatch or the picker discards typed text and its format explanation (one-slot rule).
        const base =
          source === 'typed' ? { ...own, settled: true } : { ...own, draft: null, settled: false };
        return { ...current, [target]: withMessage(base, message) };
      });
      return null;
    }
    // Success: this field's text and explanation go. Explanations in other fields go only with a
    // real change — choosing the applied color again changes nothing (slot rule 3).
    settle(target, base, result.value, interim);
    return result.value;
  }

  /**
   * Finishes typing in `target` (Enter, blur, outside pointerdown). Idempotent for blur and
   * pointerdown; an `explicit` Enter retries a refused text — the other color may have changed
   * since (AC-02), and AC-05 only forbids applying it on its own.
   */
  function commitDraft(
    target: ColorTarget,
    base: StyleSettings = style,
    explicit = false,
  ): StyleSettings | null {
    const { draft, settled } = fields[target];
    if (draft === null || (settled && !explicit)) return null;
    if (draft.trim() === '') {
      setFields((current) => {
        const own = current[target];
        const message = own.message === 'invalid-hex' ? null : own.message;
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
   * A valid typed code of each of the three fields is applied before a pressed control acts, in
   * turn, as leaving the field (AC-02, ADR-0002). The `style` prop is still the old one inside that
   * control's handler, so the returned style is the base of what it does.
   */
  function commitDrafts(): StyleSettings {
    let base = style;
    for (const target of TARGETS) base = commitDraft(target, base) ?? base;
    return base;
  }

  /** A pressed swatch. */
  function choose(target: ColorTarget, color: HexColor) {
    tryApply(target, color, 'swatch', commitDrafts());
  }

  /** "Same as module color": also when chosen again, it discards the pupil text and explanation. */
  function follow() {
    const base = commitDrafts();
    settle('pupil', base, followModuleColor(base));
  }

  /** Reset / Swap. After it all unapplied text and explanations go. */
  function act(action: (style: StyleSettings) => StyleSettings) {
    const base = commitDrafts();
    const next = action(base);
    // Unchanged colors are not a change: they must not clear the download status line (F8).
    if (colorsChanged(base, next)) onStyleChange(next);
    setFields(ALL_CLEAN);
  }

  /** A drag in the system picker: a matching color is skipped silently (AC-05). */
  function pickerInput(target: ColorTarget, value: string) {
    const parsed = parseHexColor(value);
    if (parsed.ok && applyColor(style, target, parsed.value).ok) {
      tryApply(target, parsed.value, 'picker', style, true);
    }
  }

  /**
   * The end of a picker choice is always a finished change, so the end of a drag reaches the
   * announcement (readability-warning ADR-0003). When it changes nothing — the same or a refused
   * color — the `style` prop itself goes up, so the download status line stays (F8).
   */
  function pickerChange(target: ColorTarget, value: string) {
    const parsed = parseHexColor(value);
    const next = parsed.ok ? tryApply(target, parsed.value, 'picker') : null;
    if (next === null || !colorsChanged(style, next)) onStyleChange(style);
  }

  return (
    <div className={styles.root}>
      <div className={styles.groups}>
        {TARGETS.map((target) => (
          <ColorField
            key={target}
            {...GROUP[target]}
            applied={shown(style, target)}
            draft={fields[target].draft}
            message={fields[target].message}
            messageKey={fields[target].messageKey}
            onSwatch={(color) => choose(target, color)}
            onPickerInput={(value) => pickerInput(target, value)}
            onPickerChange={(value) => pickerChange(target, value)}
            onDraftChange={(text) =>
              setFields((current) => ({
                ...current,
                [target]: { ...current[target], draft: text, settled: false },
              }))
            }
            onCommit={(explicit) => commitDraft(target, style, explicit)}
            follow={
              target === 'pupil'
                ? {
                    label: SAME_AS_MODULE,
                    color: style.moduleColor,
                    selected: style.eyePupilColor === null,
                    onSelect: follow,
                  }
                : undefined
            }
          />
        ))}
      </div>
      {/* `act` commits the drafts before acting, so the outside-pointer commit stays out (F3). */}
      <div className={styles.actions}>
        <Button {...{ [COMMITS_DRAFTS_ITSELF]: '' }} onClick={() => act(resetColors)}>
          Reset colors
        </Button>
        <Button {...{ [COMMITS_DRAFTS_ITSELF]: '' }} onClick={() => act(swapColors)}>
          Swap colors
        </Button>
      </div>
    </div>
  );
}
