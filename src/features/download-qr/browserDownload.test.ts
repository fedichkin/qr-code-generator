import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rasterizePng, REVOKE_DELAY_MS, saveBlob } from './browserDownload';

let urls = 0;

beforeEach(() => {
  vi.useFakeTimers();
  urls = 0;
  URL.createObjectURL = vi.fn(() => `blob:http://localhost/id-${++urls}`);
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('saveBlob', () => {
  it('clicks a download link with a blob address, removes it, and frees the address after 40 s', () => {
    const clicked: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      expect(this.isConnected).toBe(true);
      clicked.push(this);
    });
    const blob = new Blob(['<svg/>'], { type: 'image/svg+xml' });

    saveBlob(blob, 'qr-code.svg');

    expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
    expect(clicked).toHaveLength(1);
    const link = clicked[0]!;
    expect(link.getAttribute('href')).toBe('blob:http://localhost/id-1');
    expect(link.getAttribute('download')).toBe('qr-code.svg');
    expect(link.hasAttribute('target')).toBe(false);
    expect(link.isConnected).toBe(false);
    expect(document.querySelector('a[download]')).toBeNull();

    expect(REVOKE_DELAY_MS).toBe(40_000);
    vi.advanceTimersByTime(REVOKE_DELAY_MS - 1);
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:http://localhost/id-1');
  });

  it('gives two saves in a row their own addresses and frees each of them', () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    saveBlob(new Blob(['a']), 'qr-code.svg');
    saveBlob(new Blob(['b']), 'qr-code.png');
    vi.advanceTimersByTime(REVOKE_DELAY_MS);

    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:http://localhost/id-1');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:http://localhost/id-2');
    expect(document.querySelectorAll('a').length).toBe(0);
  });
});

/** Replaces `Image` so a test decides when (and whether) it loads or fails. */
function controlledImage() {
  const images: HTMLImageElement[] = [];
  const RealImage = window.Image;
  vi.stubGlobal(
    'Image',
    class {
      constructor() {
        const image = new RealImage();
        images.push(image);
        return image;
      }
    },
  );
  return images;
}

function stubCanvas(toBlob: (callback: BlobCallback) => void) {
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage: vi.fn(),
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(toBlob);
}

describe('rasterizePng', () => {
  it('resolves png-timeout at the 5 s deadline when the image never loads, without throwing', async () => {
    controlledImage();
    const settled = vi.fn();

    const pending = rasterizePng('<svg/>', 1044).then(settled);
    await vi.advanceTimersByTimeAsync(4999);
    expect(settled).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    await pending;

    expect(settled).toHaveBeenCalledWith({
      ok: false,
      error: expect.objectContaining({ code: 'png-timeout' }),
    });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:http://localhost/id-1');
  });

  it('resolves png-failed when the image cannot be decoded', async () => {
    const images = controlledImage();

    const pending = rasterizePng('<svg/>', 1044);
    images[0]!.dispatchEvent(new Event('error'));

    expect(await pending).toEqual({
      ok: false,
      error: expect.objectContaining({ code: 'png-failed' }),
    });
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:http://localhost/id-1');
  });

  it('resolves png-failed when toBlob gives null', async () => {
    const images = controlledImage();
    stubCanvas((callback) => callback(null));

    const pending = rasterizePng('<svg/>', 1044);
    images[0]!.dispatchEvent(new Event('load'));

    expect(await pending).toEqual({
      ok: false,
      error: expect.objectContaining({ code: 'png-failed' }),
    });
  });

  it('draws on an sRGB canvas so PNG pixels match the applied colors (qr-colors sad §11 R2)', async () => {
    const images = controlledImage();
    stubCanvas((callback) => callback(new Blob(['png'], { type: 'image/png' })));

    const pending = rasterizePng('<svg/>', 1044);
    images[0]!.dispatchEvent(new Event('load'));

    expect((await pending).ok).toBe(true);
    expect(HTMLCanvasElement.prototype.getContext).toHaveBeenCalledWith('2d', {
      colorSpace: 'srgb',
    });
  });

  it('turns a SecurityError from a tainted canvas into png-failed', async () => {
    const images = controlledImage();
    stubCanvas(() => {
      throw new DOMException('tainted', 'SecurityError');
    });

    const pending = rasterizePng('<svg/>', 1044);
    images[0]!.dispatchEvent(new Event('load'));

    expect(await pending).toEqual({
      ok: false,
      error: expect.objectContaining({ code: 'png-failed' }),
    });
  });

  it('draws the image on a side × side canvas and resolves the PNG blob', async () => {
    const images = controlledImage();
    const png = new Blob(['png'], { type: 'image/png' });
    stubCanvas((callback) => callback(png));

    const pending = rasterizePng('<svg/>', 1044);
    images[0]!.dispatchEvent(new Event('load'));

    expect(await pending).toEqual({ ok: true, value: png });
    const toBlob = vi.mocked(HTMLCanvasElement.prototype.toBlob);
    const canvas = toBlob.mock.contexts[0] as HTMLCanvasElement | undefined;
    expect(canvas?.width).toBe(1044);
    expect(canvas?.height).toBe(1044);
    expect(HTMLCanvasElement.prototype.toBlob).toHaveBeenCalledWith(
      expect.any(Function),
      'image/png',
    );
  });

  it('discards a PNG that is ready only after the deadline', async () => {
    const images = controlledImage();
    let finish: BlobCallback = () => {};
    stubCanvas((callback) => {
      finish = callback;
    });

    const pending = rasterizePng('<svg/>', 1044);
    images[0]!.dispatchEvent(new Event('load'));
    await vi.advanceTimersByTimeAsync(5000);
    finish(new Blob(['late'], { type: 'image/png' }));

    expect(await pending).toEqual({
      ok: false,
      error: expect.objectContaining({ code: 'png-timeout' }),
    });
  });

  it('keeps the content out of error messages', async () => {
    const images = controlledImage();
    const svg = '<svg data-secret="https://private.example/token"/>';

    const pending = rasterizePng(svg, 1044);
    images[0]!.dispatchEvent(new Event('error'));
    const result = await pending;

    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.message).not.toContain('private');
  });
});
