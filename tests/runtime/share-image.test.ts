// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { SHARE_CARD_PROBES } from '@/lib/share-image/card';
import { SHARE_THEMES, shareModeOf } from '@/lib/share-image/theme';
import { dirtyResume, startFakeApi, type FakeReply } from '@/tests/helpers/fake-api';
import type { TestServer } from '@/tests/helpers/http-server';
import { decodePng, distance } from '@/tests/helpers/png';
import { PAGES, get, render, type PageSpec } from '@/tests/helpers/runtime-pages';
import { TEST_SITE, startStandalone, type StandaloneServer } from '@/tests/helpers/standalone';

let api: TestServer;
let server: StandaloneServer;
let name = 'Ada Ejemplo';
let forced: FakeReply | undefined;

const IMMUTABLE = 'public, max-age=31536000, immutable';
const pageOf = (spec: PageSpec) => (spec.mode === 'services' ? 'services' : 'profile');

beforeAll(async () => {
  api = await startFakeApi({
    resume: (lang) => {
      const base = dirtyResume(lang) as { profile: Record<string, unknown> };
      return { ...base, profile: { ...base.profile, name } };
    },
    respond: (resource) => (resource === 'resume' ? forced : undefined),
  });
  server = await startStandalone({ apiUrl: api.url });
}, 120_000);

afterAll(async () => {
  await server?.stop();
  await api?.close();
});

/** The og:image URL a page declares, rebased onto the test server (same path and query). */
async function imageUrlOf(pathname: string): Promise<{ declared: string; local: string }> {
  const { doc } = await render(server, PAGES.find((spec) => spec.path === pathname) as PageSpec);
  const declared = doc.querySelector('meta[property="og:image"]')?.getAttribute('content') ?? '';
  const url = new URL(declared);
  return { declared, local: `${server.url}${url.pathname}${url.search}` };
}

/** The JSON lines the server printed (Next's own banner is not JSON). */
const jsonLines = (): Array<Record<string, unknown>> =>
  server
    .log()
    .split('\n')
    .filter((line) => line.startsWith('{'))
    .map((line) => JSON.parse(line) as Record<string, unknown>);

describe('runtime share image', () => {
  it('OG-T21: each page declares one og:image and one twitter:image, equal, versioned and of its page and language, 1200x630 image/png with the alt text, on a summary_large_image card; the 4 URLs differ', async () => {
    const urls = new Set<string>();
    for (const spec of PAGES) {
      const { doc, text } = await render(server, spec);
      // The raw attribute order the CI smoke greps for (OG-T30).
      expect(text, spec.path).toContain(`og:image" content="${TEST_SITE}/og/${pageOf(spec)}-${spec.lang}.png?v=`);
      const content = (selector: string) => [...doc.querySelectorAll(selector)].map((meta) => meta.getAttribute('content'));
      const og = content('meta[property="og:image"]');
      const twitter = content('meta[name="twitter:image"]');
      expect(og, spec.path).toHaveLength(1);
      expect(twitter, spec.path).toEqual(og);
      const page = pageOf(spec);
      const pattern = new RegExp(`^${TEST_SITE.replace(/\./g, '\\.')}/og/${page}-${spec.lang}\\.png\\?v=[0-9a-f]{16}$`);
      expect(og[0], spec.path).toMatch(pattern);
      expect(content('meta[property="og:image:width"]'), spec.path).toEqual(['1200']);
      expect(content('meta[property="og:image:height"]'), spec.path).toEqual(['630']);
      expect(content('meta[property="og:image:type"]'), spec.path).toEqual(['image/png']);
      const alt = content('meta[property="og:image:alt"]');
      expect(alt, spec.path).toHaveLength(1);
      expect(alt[0], spec.path).toContain('Ada Ejemplo');
      expect(alt[0], spec.path).toContain(getDictionary(spec.lang).hero[page].h1);
      expect(content('meta[name="twitter:image:alt"]'), spec.path).toEqual(alt);
      expect(content('meta[name="twitter:card"]'), spec.path).toEqual(['summary_large_image']);
      urls.add(og[0] as string);
    }
    expect(urls.size).toBe(4);
  }, 60_000);

  it('OG-T22: each declared URL is a 1200x630 PNG with the colours of its mode and an immutable cache; without v or with another v it is a no-cache 200; HEAD is a 200 image/png', async () => {
    for (const spec of PAGES) {
      const { local } = await imageUrlOf(spec.path);
      const response = await fetch(local);
      expect(response.status, spec.path).toBe(200);
      expect(response.headers.get('content-type'), spec.path).toBe('image/png');
      expect(response.headers.get('cache-control'), spec.path).toBe(IMMUTABLE);
      const image = decodePng(new Uint8Array(await response.arrayBuffer()));
      expect([image.width, image.height], spec.path).toEqual([1200, 630]);
      const theme = SHARE_THEMES[shareModeOf(pageOf(spec))];
      expect(distance(image, SHARE_CARD_PROBES.background, theme.bg), `${spec.path} background`).toBeLessThanOrEqual(12);
      expect(distance(image, SHARE_CARD_PROBES.core, theme.accent), `${spec.path} core`).toBeLessThanOrEqual(12);
    }
    for (const query of ['', '?v=0000000000000000']) {
      const response = await fetch(`${server.url}/og/services-es.png${query}`);
      expect(response.status, query).toBe(200);
      expect(response.headers.get('content-type'), query).toBe('image/png');
      expect(response.headers.get('cache-control'), query).toBe('no-cache');
      await response.arrayBuffer();
    }
    const head = await fetch(`${server.url}/og/profile-en.png`, { method: 'HEAD' });
    expect(head.status).toBe(200);
    expect(head.headers.get('content-type')).toBe('image/png');
  }, 60_000);

  it('OG-T23: the version is stable while the content is, and a new name gives a new v whose URL serves other bytes', async () => {
    const first = await imageUrlOf('/');
    expect((await imageUrlOf('/')).declared).toBe(first.declared);
    const before = Buffer.from(await (await fetch(first.local)).arrayBuffer());
    name = 'Eva Ejemplo';
    try {
      const second = await imageUrlOf('/');
      expect(second.declared).not.toBe(first.declared);
      const response = await fetch(second.local);
      expect(response.status).toBe(200);
      expect(response.headers.get('cache-control')).toBe(IMMUTABLE);
      expect(Buffer.from(await response.arrayBuffer()).equals(before)).toBe(false);
    } finally {
      name = 'Ada Ejemplo';
    }
  }, 60_000);

  it('OG-T24: unknown names are 404 without asking the API, and a trailing slash is a 308 to the file', async () => {
    const before = api.requests.length;
    for (const pathname of ['/og/services-fr.png', '/og/services-es.jpg', '/og/SERVICES-ES.PNG', '/og/x/services-es.png', '/og/']) {
      const response = await get(server, pathname);
      expect(response.status, pathname).toBe(404);
    }
    expect(api.requests.slice(before)).toEqual([]);
    const slash = await get(server, '/og/services-es.png/');
    expect(slash.status).toBe(308);
    expect(slash.headers.get('location')).toBe('/og/services-es.png');
  }, 60_000);

  it('OG-T25: with the image in memory, an API that answers 503 makes it a 5xx without the API address, logged as api_call + render_error of /og/[image]; it recovers, and a garbage resume is a 5xx too', async () => {
    const { local } = await imageUrlOf('/en/profile/');
    expect((await fetch(local)).status).toBe(200);
    const host = new URL(api.url).host;
    try {
      forced = { status: 503, body: { title: 'down', status: 503, code: 'DOWN' } };
      const down = await fetch(local);
      expect(down.status).toBeGreaterThanOrEqual(500);
      const body = await down.text();
      expect(body).not.toContain(api.url);
      expect(body).not.toContain(host);
      await vi.waitFor(
        () => expect(jsonLines().some((line) => line.event === 'render_error' && line.route_path === '/og/[image]')).toBe(true),
        { timeout: 10_000 },
      );
      expect(jsonLines().some((line) => line.event === 'api_call')).toBe(true);

      forced = undefined;
      expect((await fetch(local)).status).toBe(200);

      forced = { status: 200, body: { language: 'en', profile: 'not a profile' } };
      const garbage = await fetch(local);
      expect(garbage.status).toBeGreaterThanOrEqual(500);
      await garbage.arrayBuffer();
    } finally {
      forced = undefined;
    }
  }, 60_000);

  it('OG-T26: the sitemap does not list /og/, robots.txt does not block it, and the image carries none of the panel headers', async () => {
    const sitemap = await get(server, '/sitemap.xml');
    expect(sitemap.text).not.toContain('/og/');
    const robots = await get(server, '/robots.txt');
    const disallowed = [...robots.text.matchAll(/^Disallow:\s*(\S*)\s*$/gim)].map((match) => match[1] as string);
    expect(disallowed.filter((rule) => rule !== '' && '/og/services-es.png'.startsWith(rule))).toEqual([]);
    const image = await fetch(`${server.url}/og/services-es.png`);
    expect(image.status).toBe(200);
    for (const header of ['x-robots-tag', 'x-frame-options', 'content-security-policy']) expect(image.headers.get(header), header).toBeNull();
    await image.arrayBuffer();
  }, 60_000);
});
