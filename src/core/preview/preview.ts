/**
 * The editor state machine (ADR-0005): one pure transition function, so the field, the preview
 * and the too-long explanation cannot drift apart. `App` drives it with `useReducer`.
 */
import { encodeContent, isBlankContent, type QrCode } from '../qr';
import { DEFAULT_STYLE, type StyleSettings } from '../style';

export type PreviewState =
  | { readonly kind: 'demo' }
  | { readonly kind: 'current'; readonly code: QrCode }
  /** The last current code; the content is too long now. */
  | { readonly kind: 'stale'; readonly code: QrCode }
  /** The content is too long and there was no current code to go stale. */
  | { readonly kind: 'none' };

export interface EditorState {
  readonly content: string;
  readonly style: StyleSettings;
  /**
   * The style of the last finished change (readability-warning ADR-0003): an interim change, such
   * as dragging in the system color picker, moves `style` but not this.
   */
  readonly settledStyle: StyleSettings;
  readonly preview: PreviewState;
}

export type EditorAction =
  | { readonly type: 'contentChanged'; readonly content: string }
  | { readonly type: 'styleChanged'; readonly style: StyleSettings; readonly interim?: boolean }
  | { readonly type: 'reset' };

const DEMO: PreviewState = { kind: 'demo' };
const NONE: PreviewState = { kind: 'none' };

export function initialEditorState(style: StyleSettings = DEFAULT_STYLE): EditorState {
  return { content: '', style, settledStyle: style, preview: DEMO };
}

/** The too-long explanation is derived from the preview, never stored beside it. */
export function isTooLong(state: EditorState): boolean {
  return state.preview.kind === 'stale' || state.preview.kind === 'none';
}

function nextPreview(previous: PreviewState, content: string): PreviewState {
  if (isBlankContent(content)) {
    return DEMO;
  }
  const result = encodeContent(content);
  if (result.ok) {
    return { kind: 'current', code: result.value };
  }
  switch (previous.kind) {
    case 'current':
      return { kind: 'stale', code: previous.code };
    case 'stale':
    case 'none':
      return previous;
    case 'demo':
      return NONE;
  }
}

export function editorReducer(state: EditorState, action: EditorAction): EditorState {
  switch (action.type) {
    case 'contentChanged':
      return {
        ...state,
        content: action.content,
        preview: nextPreview(state.preview, action.content),
      };
    case 'styleChanged':
      return action.interim
        ? { ...state, style: action.style }
        : { ...state, style: action.style, settledStyle: action.style };
    case 'reset':
      return initialEditorState(state.style);
  }
}
