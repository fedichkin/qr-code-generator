import { describe, expect, it } from 'vitest';
import { encodeContent, MAX_CONTENT_BYTES, type QrCode } from '@/core/qr';
import { DEFAULT_STYLE, isHexColor, type StyleSettings } from '@/core/style';
import {
  editorReducer,
  initialEditorState,
  isTooLong,
  type EditorAction,
  type EditorState,
} from './index';

const FITS = 'https://example.dev/portfolio';
const TOO_LONG = 'a'.repeat(MAX_CONTENT_BYTES + 1);

function codeFor(content: string): QrCode {
  const result = encodeContent(content);
  if (!result.ok) throw new Error('fixture must fit');
  return result.value;
}

const type = (content: string): EditorAction => ({ type: 'contentChanged', content });

function run(...actions: EditorAction[]): EditorState {
  return actions.reduce(editorReducer, initialEditorState());
}

describe('initialEditorState', () => {
  it('starts empty with the demo preview and the default style', () => {
    expect(initialEditorState()).toEqual({
      content: '',
      style: DEFAULT_STYLE,
      settledStyle: DEFAULT_STYLE,
      preview: { kind: 'demo' },
    });
    expect(isTooLong(initialEditorState())).toBe(false);
  });

  it('accepts a style to start from', () => {
    const style: StyleSettings = { ...DEFAULT_STYLE, dotShape: 'square' };

    expect(initialEditorState(style).style).toBe(style);
  });
});

describe('editorReducer — the SCR-01 transition table', () => {
  it('default/empty → success: content that fits gives the current code for it (AC-01)', () => {
    const state = run(type(FITS));

    expect(state.preview).toEqual({ kind: 'current', code: codeFor(FITS) });
    expect(state.content).toBe(FITS);
    expect(isTooLong(state)).toBe(false);
  });

  it('default/empty → error · none: pasting too-long content shows no code (AC-05b)', () => {
    const state = run(type(TOO_LONG));

    expect(state.preview).toEqual({ kind: 'none' });
    expect(isTooLong(state)).toBe(true);
  });

  it('success → success: any change that fits re-encodes the new content (AC-07)', () => {
    const state = run(type('h'), type('ht'));

    expect(state.preview).toEqual({ kind: 'current', code: codeFor('ht') });
  });

  it.each(['', '   ', '\n\n', ' \t\n '])(
    'success → empty: %j shows the demo with no error (AC-04)',
    (blank) => {
      const state = run(type(FITS), type(blank));

      expect(state.preview).toEqual({ kind: 'demo' });
      expect(state.content).toBe(blank);
      expect(isTooLong(state)).toBe(false);
    },
  );

  it('success → error · stale: the last current code is kept, dimmed (AC-05)', () => {
    const before = run(type(FITS));
    const state = editorReducer(before, type(TOO_LONG));

    expect(state.preview.kind).toBe('stale');
    expect(state.preview).toEqual({ kind: 'stale', code: codeFor(FITS) });
    if (before.preview.kind === 'current' && state.preview.kind === 'stale') {
      expect(state.preview.code).toBe(before.preview.code);
    }
    expect(isTooLong(state)).toBe(true);
  });

  it('error · stale → error · stale: still too long keeps the very same preview', () => {
    const stale = run(type(FITS), type(TOO_LONG));
    const state = editorReducer(stale, type(`${TOO_LONG}b`));

    expect(state.preview).toBe(stale.preview);
    expect(state.content).toBe(`${TOO_LONG}b`);
  });

  it('error · none → error · none: still too long stays none', () => {
    const none = run(type(TOO_LONG));
    const state = editorReducer(none, type(`${TOO_LONG}b`));

    expect(state.preview).toBe(none.preview);
  });

  it('error · stale → success: shortening shows the current code of the new content (AC-06)', () => {
    const state = run(type(FITS), type(TOO_LONG), type('short'));

    expect(state.preview).toEqual({ kind: 'current', code: codeFor('short') });
    expect(isTooLong(state)).toBe(false);
  });

  it('error · none → success: shortening shows the current code of the new content (AC-06b)', () => {
    const state = run(type(TOO_LONG), type('short'));

    expect(state.preview).toEqual({ kind: 'current', code: codeFor('short') });
    expect(isTooLong(state)).toBe(false);
  });

  it.each([
    ['error · stale', [type(FITS), type(TOO_LONG)]],
    ['error · none', [type(TOO_LONG)]],
  ])('%s → empty: erasing everything shows the demo with no error (AC-06c)', (_from, actions) => {
    const state = run(...actions, type(''));

    expect(state.preview).toEqual({ kind: 'demo' });
    expect(isTooLong(state)).toBe(false);
  });

  it('AC-06c chain: current → stale → erase → too-long paste gives none, not the old code', () => {
    const state = run(type(FITS), type(TOO_LONG), type(''), type(TOO_LONG));

    expect(state.preview).toEqual({ kind: 'none' });
  });
});

describe('editorReducer — invariants', () => {
  it('keeps a ≥ 1 MB paste in full: content is never truncated (AC-05)', () => {
    const huge = 'x'.repeat(1024 * 1024);
    const state = run(type(huge));

    expect(state.content).toBe(huge);
    expect(state.preview).toEqual({ kind: 'none' });
  });

  it('stores content exactly as given: no trim, no normalization (AC-09)', () => {
    const content = 'Привіт, світ 👋 \né';

    expect(run(type(content)).content).toBe(content);
  });

  it('a current preview always encodes exactly the content in the field (AC-07)', () => {
    const steps = ['a', 'ab', TOO_LONG, 'abc', ' ', 'abcd', `${TOO_LONG}x`, ''];
    let state = initialEditorState();
    for (const content of steps) {
      state = editorReducer(state, type(content));
      if (state.preview.kind === 'current') {
        expect(state.preview.code).toEqual(codeFor(state.content));
      }
    }
  });

  it('a finished styleChanged replaces only the style and settled style', () => {
    const before = run(type(FITS));
    const moduleColor = '#3d322b';
    if (!isHexColor(moduleColor)) throw new Error();
    const style: StyleSettings = { ...DEFAULT_STYLE, moduleColor };

    const state = editorReducer(before, { type: 'styleChanged', style });

    expect(state).toEqual({ ...before, style, settledStyle: style });
    expect(state.preview).toBe(before.preview);
  });

  it.each([
    ['current', [type(FITS)]],
    ['stale', [type(FITS), type(TOO_LONG)]],
    ['none', [type(TOO_LONG)]],
  ])('reset from %s returns to empty + demo and keeps the style (AC-10)', (_from, actions) => {
    const moduleColor = '#3d322b';
    if (!isHexColor(moduleColor)) throw new Error();
    const style: StyleSettings = { ...DEFAULT_STYLE, moduleColor };
    const before = [...actions, { type: 'styleChanged', style } as const].reduce(
      editorReducer,
      initialEditorState(),
    );

    expect(editorReducer(before, { type: 'reset' })).toEqual({
      content: '',
      style,
      settledStyle: style,
      preview: { kind: 'demo' },
    });
  });

  it('is pure: the same input twice gives structurally equal results and leaves the input alone', () => {
    const before = run(type(FITS));
    const snapshot = structuredClone(before);

    expect(editorReducer(before, type('next'))).toEqual(editorReducer(before, type('next')));
    expect(before).toEqual(snapshot);
  });
});

describe('editorReducer — settledStyle (readability-warning AC-09, AC-12)', () => {
  function styleWith(moduleColor: string): StyleSettings {
    if (!isHexColor(moduleColor)) throw new Error('fixture must be a hex color');
    return { ...DEFAULT_STYLE, moduleColor };
  }

  it('initialEditorState settles the starting style', () => {
    const start = initialEditorState();
    expect(start.settledStyle).toBe(start.style);

    const style = styleWith('#3d322b');
    expect(initialEditorState(style).settledStyle).toBe(style);
  });

  it('an interim change replaces the style but not the settled style', () => {
    const before = initialEditorState();
    const style = styleWith('#fbe1e1');

    const state = editorReducer(before, { type: 'styleChanged', style, interim: true });

    expect(state.style).toBe(style);
    expect(state.settledStyle).toBe(DEFAULT_STYLE);
  });

  it('a finished change replaces both', () => {
    const style = styleWith('#fbe1e1');

    const state = editorReducer(initialEditorState(), { type: 'styleChanged', style });

    expect(state.style).toBe(style);
    expect(state.settledStyle).toBe(style);
  });

  it('interim changes then a finished change with the same style object settle it', () => {
    const first = styleWith('#fbe1e1');
    const last = styleWith('#7a1f2b');

    const actions: EditorAction[] = [
      { type: 'styleChanged', style: first, interim: true },
      { type: 'styleChanged', style: last, interim: true },
      { type: 'styleChanged', style: last },
    ];
    const state = actions.reduce(editorReducer, initialEditorState());

    expect(state.settledStyle).toBe(last);
    expect(state.style).toBe(state.settledStyle);
  });

  it('a content change leaves the settled style alone', () => {
    const before = editorReducer(initialEditorState(), {
      type: 'styleChanged',
      style: styleWith('#fbe1e1'),
      interim: true,
    });

    expect(editorReducer(before, type(FITS)).settledStyle).toBe(DEFAULT_STYLE);
  });

  it('reset after a finished change keeps both style and settled style', () => {
    const style = styleWith('#3d322b');
    const before = editorReducer(run(type(FITS)), { type: 'styleChanged', style });

    const state = editorReducer(before, { type: 'reset' });

    expect(state.style).toBe(style);
    expect(state.settledStyle).toBe(style);
  });
});
