// @vitest-environment node
import { describe, expect, it } from 'vitest';
import type { Resume } from '@/lib/api/types';
import { getDictionary } from '@/lib/i18n/dictionaries';
import { interpolate } from '@/lib/i18n/format';
import { allRoutes, type Route } from '@/lib/i18n/routes';
import { resumeEn, resumeEs } from '@/tests/fixtures/resume';
import { SENTINELS, dirtyResume } from '@/tests/helpers/fake-api';
import {
  SHARE_IMAGE_REVISION,
  parseShareImageFile,
  shareCardModel,
  shareImageFile,
  shareImageMeta,
  shareImageVersion,
  type ShareCardModel,
} from './model';

const SITE = 'https://cv.example.test';
const resumeOf = (route: Route): Resume => (route.lang === 'es' ? resumeEs : resumeEn);
const withProfile = (resume: Resume, profile: Partial<Resume['profile']>): Resume => ({ ...resume, profile: { ...resume.profile, ...profile } });

describe('share image model', () => {
  it('OG-T1: services carry the offer eyebrow and headline, the profile the label and its headline; all carry AE, the name and the host, and nothing else', () => {
    for (const route of allRoutes()) {
      const dict = getDictionary(route.lang);
      const model = shareCardModel(resumeOf(route), route, SITE);
      const label = `${route.lang} ${route.page}`;
      if (route.page === 'services') {
        expect(model.eyebrow, label).toBe(dict.hero.services.eyebrow);
        expect(model.headline, label).toBe(dict.hero.services.h1);
      } else {
        expect(model.eyebrow, label).toBe(resumeOf(route).profile.label);
        expect(model.headline, label).toBe(dict.hero.profile.h1);
      }
      expect(model, label).toMatchObject({ lang: route.lang, page: route.page, initials: 'AE', name: 'Ada Ejemplo', host: 'cv.example.test' });
      expect(Object.keys(model), label).toEqual(['lang', 'page', 'initials', 'name', 'eyebrow', 'headline', 'host']);
    }
  });

  it('OG-T2: a hostile resume leaks no sentinel, email, city nor country into the model; a blank label gives an empty profile eyebrow', () => {
    for (const route of allRoutes()) {
      const dirty = dirtyResume(route.lang) as unknown as Resume;
      const serialized = JSON.stringify(shareCardModel(dirty, route, SITE));
      for (const value of Object.values(SENTINELS)) expect(serialized, `${route.lang} ${route.page}`).not.toContain(value);
      const { contact, profile } = resumeOf(route);
      // The country as the hero shows it (formatCountry of countryCode ES).
      for (const value of [contact.email, profile.city as string, 'España', 'Spain']) {
        expect(serialized, `${route.lang} ${route.page} ${value}`).not.toContain(value);
      }
    }
    const blank = withProfile(resumeEs, { label: '   ' });
    expect(shareCardModel(blank, { lang: 'es', page: 'profile' }, SITE).eyebrow).toBe('');
  });

  it('OG-T3: the file names round-trip through parseShareImageFile and any other name is null', () => {
    const files = allRoutes().map((route) => {
      const file = shareImageFile(route);
      expect(parseShareImageFile(file), file).toEqual(route);
      return file;
    });
    expect(files).toEqual(['services-es.png', 'profile-es.png', 'services-en.png', 'profile-en.png']);
    for (const name of ['services-fr.png', 'services-es.jpg', 'SERVICES-ES.PNG', 'services-es.png.png', 'perfil-es.png', 'services-es', '', '../services-es.png']) {
      expect(parseShareImageFile(name), name).toBeNull();
    }
  });

  it('OG-T4: the version is 16 hex, stable (also for another key order) and changes with the name, host, revision, language and, only on the profile, the label', () => {
    const route: Route = { lang: 'es', page: 'services' };
    const model = shareCardModel(resumeEs, route, SITE);
    const version = shareImageVersion(model);
    expect(version).toMatch(/^[0-9a-f]{16}$/);
    expect(shareImageVersion(model)).toBe(version);
    const reordered = Object.fromEntries(Object.entries(model).reverse()) as unknown as ShareCardModel;
    expect(Object.keys(reordered)).not.toEqual(Object.keys(model));
    expect(shareImageVersion(reordered)).toBe(version);

    expect(shareImageVersion({ ...model, name: 'Eva Ejemplo' })).not.toBe(version);
    expect(shareImageVersion(shareCardModel(resumeEs, route, 'https://otro.example.test'))).not.toBe(version);
    expect(shareImageVersion(model, SHARE_IMAGE_REVISION + 1)).not.toBe(version);
    expect(shareImageVersion(shareCardModel(resumeEn, { lang: 'en', page: 'services' }, SITE))).not.toBe(version);

    const relabelled = withProfile(resumeEs, { label: 'Otra etiqueta de ejemplo' });
    const profile: Route = { lang: 'es', page: 'profile' };
    expect(shareImageVersion(shareCardModel(relabelled, profile, SITE))).not.toBe(shareImageVersion(shareCardModel(resumeEs, profile, SITE)));
    expect(shareImageVersion(shareCardModel(relabelled, route, SITE))).toBe(version);
  });

  it('OG-T5: shareImageMeta gives the versioned URL of the file, 1200x630 image/png and the alt text with the name and the headline of the language', () => {
    for (const route of allRoutes()) {
      const resume = resumeOf(route);
      const model = shareCardModel(resume, route, SITE);
      const dict = getDictionary(route.lang);
      expect(shareImageMeta(resume, route, SITE), `${route.lang} ${route.page}`).toEqual({
        url: `${SITE}/og/${shareImageFile(route)}?v=${shareImageVersion(model)}`,
        width: 1200,
        height: 630,
        type: 'image/png',
        alt: interpolate(dict.meta.shareImageAlt, { name: 'Ada Ejemplo', headline: dict.hero[route.page].h1 }),
      });
    }
  });
});
