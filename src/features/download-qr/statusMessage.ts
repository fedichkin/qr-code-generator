/**
 * The one message the line under the download buttons shows (screens.md §SCR-01, AC-09):
 * reason the actions are unavailable > failed-PNG explanation > confirmation > nothing.
 * No text depends on the visitor's content (spec §6.1).
 */
import type { PreviewState } from '@/core/preview';

export type DownloadResult = 'svg-sent' | 'png-sent' | 'png-failed' | 'png-timeout';

export interface StatusMessage {
  readonly tone: 'reason' | 'error' | 'confirmation';
  readonly text: string;
}

const TYPE_FIRST = 'Type some text first to download your code.';
const SHORTEN = 'Shorten the text to download your code.';
const PNG_FAILED: StatusMessage = {
  tone: 'error',
  text: "Couldn't create the PNG. Try again or download the SVG.",
};

const RESULT_MESSAGES: Record<DownloadResult, StatusMessage> = {
  'svg-sent': { tone: 'confirmation', text: 'SVG download started.' },
  'png-sent': { tone: 'confirmation', text: 'PNG download started.' },
  'png-failed': PNG_FAILED,
  'png-timeout': PNG_FAILED,
};

export function statusMessage(
  kind: PreviewState['kind'],
  result: DownloadResult | null,
): StatusMessage | null {
  switch (kind) {
    case 'demo':
      return { tone: 'reason', text: TYPE_FIRST };
    case 'stale':
    case 'none':
      return { tone: 'reason', text: SHORTEN };
    case 'current':
      return result === null ? null : RESULT_MESSAGES[result];
  }
}

/** The live-region text for a result: announced even when a reason takes over the line (AC-09). */
export function announcement(result: DownloadResult): string {
  return RESULT_MESSAGES[result].text;
}
