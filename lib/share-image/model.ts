import { createHash } from 'node:crypto';
import type { Resume } from '@/lib/api/types';
import type { Lang } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { initials, interpolate } from '@/lib/i18n/format';
import { allRoutes, type PageId, type Route } from '@/lib/i18n/routes';

export const SHARE_IMAGE_WIDTH = 1200;
export const SHARE_IMAGE_HEIGHT = 630;
export const SHARE_IMAGE_TYPE = 'image/png';

/**
 * Revision of the card design. Bump it on every visual change (template, sizes, colours or fonts): it is part of the version in the
 * image URL, so edge caches and social networks fetch the new image instead of keeping the old one for the same content.
 */
export const SHARE_IMAGE_REVISION = 1;

/** Everything the share image shows, and nothing else (no email, city, country nor summary). */
export interface ShareCardModel {
  lang: Lang;
  page: PageId;
  initials: string;
  name: string;
  eyebrow: string;
  headline: string;
  host: string;
}

/** File name of the share image of a route: `<page>-<lang>.png`. */
export function shareImageFile({ lang, page }: Route): string {
  return `${page}-${lang}.png`;
}

/** The route whose share image file is exactly `name`, or `null` (any other page, language, extension or case). */
export function parseShareImageFile(name: string): Route | null {
  return allRoutes().find((route) => shareImageFile(route) === name) ?? null;
}

/** The card of a page: the services page shows its offer eyebrow, the profile the professional label (without the country). */
export function shareCardModel(resume: Resume, route: Route, siteUrl: string): ShareCardModel {
  const dict = getDictionary(route.lang);
  const { name, label } = resume.profile;
  const eyebrow = route.page === 'services' ? dict.hero.services.eyebrow : label;
  return {
    lang: route.lang,
    page: route.page,
    initials: initials(name),
    name: name.trim(),
    eyebrow: eyebrow.trim(),
    headline: dict.hero[route.page].h1,
    host: new URL(siteUrl).host,
  };
}

/** First 16 hex of the sha256 of the card and the design revision; the key order is fixed, so equal content gives an equal version. */
export function shareImageVersion(model: ShareCardModel, revision: number = SHARE_IMAGE_REVISION): string {
  const { lang, page, initials: marks, name, eyebrow, headline, host } = model;
  const canonical = JSON.stringify({ revision, lang, page, initials: marks, name, eyebrow, headline, host });
  return createHash('sha256').update(canonical).digest('hex').slice(0, 16);
}

/** The `openGraph.images` / `twitter.images` entry of a page. */
export interface ShareImageMeta {
  url: string;
  width: number;
  height: number;
  type: string;
  alt: string;
}

export function shareImageMeta(resume: Resume, route: Route, siteUrl: string): ShareImageMeta {
  const model = shareCardModel(resume, route, siteUrl);
  return {
    url: `${siteUrl}/og/${shareImageFile(route)}?v=${shareImageVersion(model)}`,
    width: SHARE_IMAGE_WIDTH,
    height: SHARE_IMAGE_HEIGHT,
    type: SHARE_IMAGE_TYPE,
    alt: interpolate(getDictionary(route.lang).meta.shareImageAlt, { name: model.name, headline: model.headline }),
  };
}
