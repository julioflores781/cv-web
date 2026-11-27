import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { getResume } from '@/lib/api';
import type { Route } from '@/lib/i18n/routes';
import { ShareCard } from './card';
import { loadShareFonts } from './fonts';
import { SHARE_IMAGE_HEIGHT, SHARE_IMAGE_WIDTH, shareCardModel, shareImageVersion, type ShareCardModel } from './model';
import { SHARE_THEMES, shareModeOf, type ShareMode } from './theme';

export type ShareImageRenderer = (model: ShareCardModel) => Promise<Uint8Array>;

/** A rendered share image and the version of the content it was rendered from (the `v` of its URL). */
export interface ShareImage {
  png: Uint8Array;
  version: string;
}

/** Most images kept in memory: 4 variants (2 pages x 2 languages) x 2 versions of the content. */
export const MAX_CACHED_SHARE_IMAGES = 8;

// Least recently used first (Map keeps insertion order). Promises, so concurrent renders of the same version are shared.
const cache = new Map<string, Promise<Uint8Array>>();
const grids = new Map<ShareMode, Promise<string>>();

/** The mesh of a mode (the file the web uses, from `public/`) as a `data:` URI, read once per process. */
function gridOf(mode: ShareMode): Promise<string> {
  let pending = grids.get(mode);
  if (!pending) {
    pending = readFile(path.join(process.cwd(), 'public', SHARE_THEMES[mode].grid)).then(
      (svg) => `data:image/svg+xml;base64,${svg.toString('base64')}`,
    );
    grids.set(mode, pending);
    pending.catch(() => grids.delete(mode));
  }
  return pending;
}

/**
 * The production renderer: next/og (Satori + Resvg) with the local fonts. The body is read to the end here, so a render error
 * rejects (a 500) instead of reaching the client as a 200 with a cut body.
 */
export async function renderShareCard(model: ShareCardModel): Promise<Uint8Array> {
  const mode = shareModeOf(model.page);
  const [fonts, grid] = await Promise.all([loadShareFonts(), gridOf(mode)]);
  const image = new ImageResponse(ShareCard({ model, theme: SHARE_THEMES[mode], grid }), {
    width: SHARE_IMAGE_WIDTH,
    height: SHARE_IMAGE_HEIGHT,
    fonts,
  });
  return new Uint8Array(await image.arrayBuffer());
}

function remember(version: string, pending: Promise<Uint8Array>): void {
  cache.set(version, pending);
  while (cache.size > MAX_CACHED_SHARE_IMAGES) {
    const oldest = cache.keys().next();
    if (oldest.done) break;
    cache.delete(oldest.value);
  }
  // A failed render is not kept: the next request tries again. The error itself reaches the route (500 + render_error).
  pending.catch(() => {
    if (cache.get(version) === pending) cache.delete(version);
  });
}

/**
 * The share image of a page for the content the API returns right now. The API is asked on every call (a failure propagates, even
 * with an image in memory: never an image of old data); rendered images are kept in memory by version.
 */
export async function getShareImage(route: Route, siteUrl: string, renderer: ShareImageRenderer = renderShareCard): Promise<ShareImage> {
  const { resume } = await getResume(route.lang);
  const model = shareCardModel(resume, route, siteUrl);
  const version = shareImageVersion(model);
  let pending = cache.get(version);
  if (pending) {
    cache.delete(version);
    cache.set(version, pending);
  } else {
    pending = renderer(model);
    remember(version, pending);
  }
  return { png: await pending, version };
}

/** Test helpers: size of the in-memory map and a way to empty it. */
export function shareImageCacheSize(): number {
  return cache.size;
}

export function resetShareImageMemo(): void {
  cache.clear();
}
