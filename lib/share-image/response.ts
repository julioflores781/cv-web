import { getConfig } from '@/lib/api';
import { parseShareImageFile, SHARE_IMAGE_TYPE } from './model';
import { getShareImage } from './render';

/** With the current `v` the URL is immutable: a new content gives a new URL (the page always points to the current one). */
const IMMUTABLE = 'public, max-age=31536000, immutable';

/**
 * Response of `GET /og/<page>-<lang>.png?v=<version>`. An unknown file is a plain 404 without asking the API. Without `v`, or with
 * another one (content changed between the page and the image), the current image is served with `no-cache`, so no cache pins it.
 * An API or render failure propagates: Next answers 500 and `instrumentation.ts` logs `render_error`.
 */
export async function shareImageResponse(file: string, request: Request): Promise<Response> {
  const route = parseShareImageFile(file);
  if (!route) {
    return new Response('Not found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' } });
  }
  const { png, version } = await getShareImage(route, getConfig().siteUrl);
  const current = new URL(request.url).searchParams.get('v') === version;
  // A copy per response: the memo keeps the original bytes.
  return new Response(png.slice(), {
    headers: { 'Content-Type': SHARE_IMAGE_TYPE, 'Cache-Control': current ? IMMUTABLE : 'no-cache' },
  });
}
