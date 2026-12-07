import { describe, expect, it } from 'vitest';
import type { PreviewState } from '@/core/preview';
import { announcement, statusMessage, type DownloadResult } from './statusMessage';

const TYPE_FIRST = 'Type some text first to download your code.';
const SHORTEN = 'Shorten the text to download your code.';
const PNG_FAILED = "Couldn't create the PNG. Try again or download the SVG.";
const SVG_SENT = 'SVG download started.';
const PNG_SENT = 'PNG download started.';

const results: readonly (DownloadResult | null)[] = [
  null,
  'svg-sent',
  'png-sent',
  'png-failed',
  'png-timeout',
];

describe('statusMessage', () => {
  describe.each(results)('with the last result %s', (result) => {
    it('gives the demo code reason first', () => {
      expect(statusMessage('demo', result)).toEqual({ tone: 'reason', text: TYPE_FIRST });
    });

    it.each<PreviewState['kind']>(['stale', 'none'])(
      'gives the shorten reason first when the preview is %s',
      (kind) => {
        expect(statusMessage(kind, result)).toEqual({ tone: 'reason', text: SHORTEN });
      },
    );
  });

  it.each<[DownloadResult | null, ReturnType<typeof statusMessage>]>([
    [null, null],
    ['svg-sent', { tone: 'confirmation', text: SVG_SENT }],
    ['png-sent', { tone: 'confirmation', text: PNG_SENT }],
    ['png-failed', { tone: 'error', text: PNG_FAILED }],
    ['png-timeout', { tone: 'error', text: PNG_FAILED }],
  ])('shows the last result %s when the code is current', (result, expected) => {
    expect(statusMessage('current', result)).toEqual(expected);
  });
});

describe('announcement', () => {
  it.each<[DownloadResult, string]>([
    ['svg-sent', SVG_SENT],
    ['png-sent', PNG_SENT],
    ['png-failed', PNG_FAILED],
    ['png-timeout', PNG_FAILED],
  ])('announces %s with the same text the line shows', (result, text) => {
    expect(announcement(result)).toBe(text);
  });
});
