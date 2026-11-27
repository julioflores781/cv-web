// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getConfig } from '@/lib/api';
import { resumeEs } from '@/tests/fixtures/resume';
import { shareCardModel, shareImageVersion } from './model';
import { getShareImage, resetShareImageMemo } from './render';
import { shareImageResponse } from './response';

const getResume = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api', async (importOriginal) => ({ ...(await importOriginal<typeof import('@/lib/api')>()), getResume }));

const request = (query = '') => new Request(`http://x/og/services-es.png${query}`);

beforeEach(() => {
  resetShareImageMemo();
  getResume.mockReset();
  getResume.mockResolvedValue({ resume: resumeEs });
});

afterEach(() => vi.restoreAllMocks());

describe('shareImageResponse', () => {
  it('OG-T17: with the current v the PNG is immutable for a year; without v or with another one it is the same current PNG with no-cache', async () => {
    const version = shareImageVersion(shareCardModel(resumeEs, { lang: 'es', page: 'services' }, getConfig().siteUrl));
    const ok = await shareImageResponse('services-es.png', request(`?v=${version}`));
    expect(ok.status).toBe(200);
    expect(ok.headers.get('Content-Type')).toBe('image/png');
    expect(ok.headers.get('Cache-Control')).toBe('public, max-age=31536000, immutable');
    const body = new Uint8Array(await ok.arrayBuffer());
    const { png } = await getShareImage({ lang: 'es', page: 'services' }, getConfig().siteUrl);
    expect(body).toEqual(png);
    expect([...body.subarray(0, 4)]).toEqual([0x89, 0x50, 0x4e, 0x47]);

    for (const query of ['', '?v=0000000000000000']) {
      const other = await shareImageResponse('services-es.png', request(query));
      expect(other.status, query).toBe(200);
      expect(other.headers.get('Content-Type'), query).toBe('image/png');
      expect(other.headers.get('Cache-Control'), query).toBe('no-cache');
      expect(new Uint8Array(await other.arrayBuffer()), query).toEqual(png);
    }
  }, 30_000);

  it('OG-T18: an unknown file is a plain-text 404 with no-store, without asking the API', async () => {
    const missing = await shareImageResponse('services-fr.png', request());
    expect(missing.status).toBe(404);
    expect(missing.headers.get('Content-Type')).toMatch(/^text\/plain/);
    expect(missing.headers.get('Cache-Control')).toBe('no-store');
    expect(getResume).not.toHaveBeenCalled();
  });
});
