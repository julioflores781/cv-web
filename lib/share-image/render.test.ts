// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Resume } from '@/lib/api/types';
import { allRoutes, type Route } from '@/lib/i18n/routes';
import { resumeEn, resumeEs } from '@/tests/fixtures/resume';
import { decodePng, distance } from '@/tests/helpers/png';
import { SHARE_CARD_PROBES } from './card';
import { shareCardModel, shareImageVersion } from './model';
import { MAX_CACHED_SHARE_IMAGES, getShareImage, resetShareImageMemo, shareImageCacheSize, type ShareImageRenderer } from './render';
import { SHARE_THEMES, shareModeOf } from './theme';

const getResume = vi.hoisted(() => vi.fn());
vi.mock('@/lib/api', () => ({ getResume }));

const SITE = 'https://cv.example.test';
const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const FAKE = new Uint8Array([1, 2, 3]);
const SPECIAL = 'ñ á é í ó ú ü ¿ ¡ « » — · €';
const services: Route = { lang: 'es', page: 'services' };
const profile: Route = { lang: 'es', page: 'profile' };

const fixtureOf = (lang: Route['lang']): Resume => (lang === 'es' ? resumeEs : resumeEn);
const withProfile = (resume: Resume, changes: Partial<Resume['profile']>): Resume => ({ ...resume, profile: { ...resume.profile, ...changes } });
const serveResume = (resumeFor: (lang: Route['lang']) => Resume): void => {
  getResume.mockImplementation((lang: Route['lang']) => Promise.resolve({ resume: resumeFor(lang) }));
};

beforeEach(() => {
  resetShareImageMemo();
  getResume.mockReset();
  serveResume(fixtureOf);
});

afterEach(() => vi.restoreAllMocks());

describe('share image render (real next/og)', () => {
  it('OG-T11: each of the 4 variants is a PNG of 1200x630 under 300 KB with the background and the core colour of its mode', async () => {
    for (const route of allRoutes()) {
      const label = `${route.lang} ${route.page}`;
      const { png } = await getShareImage(route, SITE);
      expect([...png.subarray(0, 8)], label).toEqual(PNG_SIGNATURE);
      expect(png.byteLength, label).toBeLessThanOrEqual(300 * 1024);
      const image = decodePng(png);
      expect([image.width, image.height], label).toEqual([1200, 630]);
      const theme = SHARE_THEMES[shareModeOf(route.page)];
      expect(distance(image, SHARE_CARD_PROBES.background, theme.bg), `${label} background`).toBeLessThanOrEqual(12);
      expect(distance(image, SHARE_CARD_PROBES.core, theme.accent), `${label} core`).toBeLessThanOrEqual(12);
    }
  }, 30_000);

  it('OG-T12: rendering the 4 variants with «ñ á é í ó ú ü ¿ ¡ « » — · €» in the name and the label makes no network request (no remote font nor emoji)', async () => {
    const realFetch = globalThis.fetch;
    const remote: string[] = [];
    // next/og instantiates its embedded layout engine from a `data:` URI through fetch (once per process, never on the network):
    // that one is let through; any other URL is recorded and refused.
    const spy = vi.spyOn(globalThis, 'fetch').mockImplementation((input, init) => {
      const url = input instanceof Request ? input.url : String(input);
      if (url.startsWith('data:')) return realFetch(input, init);
      remote.push(url);
      return Promise.reject(new Error('network is not allowed in this test'));
    });
    serveResume((lang) => withProfile(fixtureOf(lang), { name: `Ada ${SPECIAL} Ejemplo`, label: `Ingeniera ${SPECIAL}` }));
    for (const route of allRoutes()) {
      const image = decodePng((await getShareImage(route, SITE)).png);
      expect([image.width, image.height], `${route.lang} ${route.page}`).toEqual([1200, 630]);
    }
    expect(remote).toEqual([]);
    expect(spy.mock.calls.every(([input]) => String(input instanceof Request ? input.url : input).startsWith('data:'))).toBe(true);
  }, 30_000);

  it('OG-T13: a 120-character name and a 300-character label still render the profile at 1200x630', async () => {
    serveResume((lang) => withProfile(fixtureOf(lang), { name: `Ada ${'Nombre '.repeat(16)}Ejemplo`.slice(0, 120), label: 'etiqueta '.repeat(34).slice(0, 300) }));
    const image = decodePng((await getShareImage(profile, SITE)).png);
    expect([image.width, image.height]).toEqual([1200, 630]);
  }, 30_000);
});

describe('share image memo', () => {
  it('OG-T14: one render per version (sequential and simultaneous requests), another render when the name changes, and at most MAX_CACHED_SHARE_IMAGES kept, least recently used out first', async () => {
    const render = vi.fn<ShareImageRenderer>().mockResolvedValue(FAKE);
    const first = await getShareImage(services, SITE, render);
    const second = await getShareImage(services, SITE, render);
    expect(first.png).toBe(FAKE);
    expect(second.version).toBe(first.version);
    expect(first.version).toBe(shareImageVersion(shareCardModel(resumeEs, services, SITE)));
    expect(render).toHaveBeenCalledTimes(1);

    resetShareImageMemo();
    let release: (png: Uint8Array) => void = () => undefined;
    const slow = vi.fn<ShareImageRenderer>().mockReturnValue(new Promise<Uint8Array>((resolve) => (release = resolve)));
    const both = Promise.all([getShareImage(services, SITE, slow), getShareImage(services, SITE, slow)]);
    await vi.waitFor(() => expect(slow).toHaveBeenCalledTimes(1));
    release(FAKE);
    expect((await both).map(({ png }) => png)).toEqual([FAKE, FAKE]);
    expect(slow).toHaveBeenCalledTimes(1);

    serveResume((lang) => withProfile(fixtureOf(lang), { name: 'Eva Ejemplo' }));
    await getShareImage(services, SITE, render);
    expect(render).toHaveBeenCalledTimes(2);

    resetShareImageMemo();
    render.mockClear();
    const call = async (name: string): Promise<void> => {
      serveResume((lang) => withProfile(fixtureOf(lang), { name }));
      await getShareImage(services, SITE, render);
    };
    const names = Array.from({ length: MAX_CACHED_SHARE_IMAGES }, (_, index) => `Ada Ejemplo ${index}`);
    for (const name of names) await call(name);
    expect(shareImageCacheSize()).toBe(MAX_CACHED_SHARE_IMAGES);
    await call(names[0] as string); // touched: the second one is now the least recently used
    expect(render).toHaveBeenCalledTimes(MAX_CACHED_SHARE_IMAGES);
    await call('Ada Ejemplo nueva');
    expect(shareImageCacheSize()).toBe(MAX_CACHED_SHARE_IMAGES);
    await call(names[0] as string); // still kept
    expect(render).toHaveBeenCalledTimes(MAX_CACHED_SHARE_IMAGES + 1);
    await call(names[1] as string); // evicted: rendered again
    expect(render).toHaveBeenCalledTimes(MAX_CACHED_SHARE_IMAGES + 2);
    expect(shareImageCacheSize()).toBe(MAX_CACHED_SHARE_IMAGES);
  });

  it('OG-T15: a failed render rejects and is not kept; the next request renders again and resolves', async () => {
    const render = vi.fn<ShareImageRenderer>().mockRejectedValueOnce(new Error('render failed')).mockResolvedValue(FAKE);
    await expect(getShareImage(profile, SITE, render)).rejects.toThrow(/render failed/);
    expect(shareImageCacheSize()).toBe(0);
    await expect(getShareImage(profile, SITE, render)).resolves.toMatchObject({ png: FAKE });
    expect(render).toHaveBeenCalledTimes(2);
  });

  it('OG-T16: the API is asked on every request, and a failing API rejects even with the image in memory', async () => {
    const render = vi.fn<ShareImageRenderer>().mockResolvedValue(FAKE);
    await getShareImage(services, SITE, render);
    await getShareImage(services, SITE, render);
    expect(getResume).toHaveBeenCalledTimes(2);
    expect(getResume).toHaveBeenNthCalledWith(2, 'es');
    expect(shareImageCacheSize()).toBe(1);
    getResume.mockRejectedValue(new Error('Resume (es) unavailable'));
    await expect(getShareImage(services, SITE, render)).rejects.toThrow(/unavailable/);
    expect(render).toHaveBeenCalledTimes(1);
  });
});
