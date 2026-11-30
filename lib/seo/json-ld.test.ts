// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { resumeEn, resumeEs } from '@/tests/fixtures/resume';
import { getConfig } from '@/lib/api';
import { servicesEn, servicesEs } from '@/tests/fixtures/content';
import { SENTINELS, dirtyResume } from '@/tests/helpers/fake-api';
import { parseServices } from '@/lib/api/validate-content';
import type { Resume, Service } from '@/lib/api/types';
import { buildPersonJsonLd, buildServicesJsonLd, personNode, serializeJsonLd, type ServiceNode } from './json-ld';

const SITE = 'https://cv.example.test';

describe('buildPersonJsonLd', () => {
  it('SD-T1 (HS-T14, T87, BA-T7 T33): Person.url is the profile of the language and @id is SITE/#person (default and custom siteUrl), with name, jobTitle and sameAs of Ada, no inLanguage and no email, telephone, birthDate nor taxID', () => {
    const { siteUrl } = getConfig({});
    expect(buildPersonJsonLd(resumeEs, 'es', siteUrl)).toMatchObject({ url: 'https://floreslab.dev/perfil/', '@id': 'https://floreslab.dev/#person' });
    expect(buildPersonJsonLd(resumeEn, 'en', siteUrl)).toMatchObject({ url: 'https://floreslab.dev/en/profile/', '@id': 'https://floreslab.dev/#person' });
    expect(buildPersonJsonLd(resumeEs, 'es', SITE)).toMatchObject({ url: `${SITE}/perfil/`, '@id': `${SITE}/#person` });
    const ld = buildPersonJsonLd(resumeEn, 'en', SITE);
    expect(ld).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Person',
      '@id': `${SITE}/#person`,
      name: 'Ada Ejemplo',
      jobTitle: resumeEn.profile.label,
      url: `${SITE}/en/profile/`,
    });
    expect(ld).not.toHaveProperty('inLanguage');
    expect(ld.sameAs).toEqual(['https://www.linkedin.com/in/ada-ejemplo', 'https://github.com/ada-ejemplo']);
    for (const [resume, lang] of [[resumeEs, 'es'], [resumeEn, 'en']] as const) {
      const out = serializeJsonLd(buildPersonJsonLd(resume, lang, SITE));
      expect(out, lang).not.toMatch(/telephone|birthDate|taxID|inLanguage/);
      expect(out, lang).not.toContain(resume.contact.email);
    }
  });

  it('BA-T7 (T34): a name containing </script> cannot close the script tag', () => {
    const evil = { ...resumeEs, profile: { ...resumeEs.profile, name: 'Ada </script><script>alert(1)</script>' } };
    const out = serializeJsonLd(buildPersonJsonLd(evil, 'es', SITE));
    expect(out).not.toContain('</script>');
    expect(out).not.toContain('<');
    expect(JSON.parse(out).name).toBe(evil.profile.name);
  });

  it('BA-T7 (T35): no telephone, birthDate or taxID keys, and no email', () => {
    const out = serializeJsonLd(buildPersonJsonLd(resumeEs, 'es', SITE));
    const keys = Object.keys(JSON.parse(out) as object);
    expect(keys).not.toEqual(expect.arrayContaining(['telephone']));
    expect(out).not.toMatch(/telephone|birthDate|taxID/);
    expect(out).not.toContain(resumeEs.contact.email);
  });

  it('extra: non-http profile URLs are left out of sameAs', () => {
    const resume = {
      ...resumeEs,
      contact: { ...resumeEs.contact, profiles: [{ network: 'X', url: 'javascript:alert(1)' }] },
    };
    expect(buildPersonJsonLd(resume, 'es', SITE).sameAs).toEqual([]);
  });
});

const SERVICE_KEYS = ['@type', 'name', 'description', 'provider', 'offers'];
const servicesOf = (ld: ReturnType<typeof buildServicesJsonLd>): ServiceNode[] => {
  const [, ...services] = ld['@graph'];
  return services;
};
const service = (overrides: Partial<Service>): Service => ({ id: 'x', title: 'Título', summary: 'Resumen.', price: null, ...overrides });

describe('buildServicesJsonLd', () => {
  it('SD-T2: @context and a @graph of the Person (as in the profile, without @context) followed by one Service per API service, in order, with summary as description and provider = { @id: SITE/#person }; no other keys', () => {
    const ld = buildServicesJsonLd(resumeEs, servicesEs, 'es', SITE);
    expect(ld['@context']).toBe('https://schema.org');
    expect(ld['@graph']).toHaveLength(4);
    const [person] = ld['@graph'];
    expect(person).toEqual(personNode(resumeEs, 'es', SITE));
    expect(person).toMatchObject({ '@type': 'Person', '@id': buildPersonJsonLd(resumeEs, 'es', SITE)['@id'] });
    expect(person).not.toHaveProperty('@context');
    const nodes = servicesOf(ld);
    expect(nodes.map((node) => node.name)).toEqual(['Web de ejemplo', 'API de ejemplo', 'Auditoría de ejemplo']);
    nodes.forEach((node, index) => {
      expect(node['@type']).toBe('Service');
      expect(node.description).toBe(servicesEs[index]?.summary);
      expect(node.provider).toEqual({ '@id': `${SITE}/#person` });
      for (const key of Object.keys(node)) expect(SERVICE_KEYS, key).toContain(key);
    });
  });

  it('SD-T3: a price gives offers.priceSpecification (minPrice, priceCurrency, valueAddedTaxIncluded: false), price: null gives no offers and from: 0 gives minPrice: 0', () => {
    const [web, api, audit] = servicesOf(buildServicesJsonLd(resumeEs, servicesEs, 'es', SITE));
    expect(web?.offers).toEqual({
      '@type': 'Offer',
      priceSpecification: { '@type': 'PriceSpecification', minPrice: 1500, priceCurrency: 'EUR', valueAddedTaxIncluded: false },
    });
    expect(api).not.toHaveProperty('offers');
    expect(audit?.offers?.priceSpecification.minPrice).toBe(0);
  });

  it('SD-T4: a blank title is not emitted, a blank summary gives no description, titles are trimmed; no services gives @graph = [Person]', () => {
    const services = [service({ title: '  ' }), service({ title: 'Sin resumen', summary: '  ' }), service({ title: '  Con espacios  ', summary: '  Resumen.  ' })];
    const nodes = servicesOf(buildServicesJsonLd(resumeEs, services, 'es', SITE));
    expect(nodes).toHaveLength(2);
    expect(nodes[0]).toMatchObject({ name: 'Sin resumen' });
    expect(nodes[0]).not.toHaveProperty('description');
    expect(nodes[1]).toMatchObject({ name: 'Con espacios', description: 'Resumen.' });
    const empty = buildServicesJsonLd(resumeEs, [], 'es', SITE);
    expect(empty['@graph']).toEqual([personNode(resumeEs, 'es', SITE)]);
  });

  it('SD-T5: extra fields of a service (sentinel phone, rating) and the private fields of a dirty resume never reach the JSON-LD', () => {
    const raw = servicesEs.map((entry) => ({ ...entry, phone: SENTINELS.phone, rating: 5 }));
    const parsed = parseServices(raw);
    expect(parsed).not.toBeNull();
    for (const resume of [resumeEs, dirtyResume('es') as unknown as Resume]) {
      const out = serializeJsonLd(buildServicesJsonLd(resume, parsed ?? [], 'es', SITE));
      // Positive control: the services are really there.
      expect(out).toContain('Web de ejemplo');
      for (const value of Object.values(SENTINELS)) expect(out).not.toContain(value);
      expect(out).not.toMatch(/aggregateRating|review|ratingValue|rating|telephone|birthDate|taxID/);
      expect(out).not.toContain(resumeEs.contact.email);
    }
  });

  it('SD-T6: a service title containing </script> cannot close the script tag and round-trips through JSON.parse', () => {
    const title = 'Web </script><script>alert(1)</script>';
    const out = serializeJsonLd(buildServicesJsonLd(resumeEs, [service({ title })], 'es', SITE));
    expect(out).not.toContain('</script>');
    expect(out).not.toContain('<');
    expect((JSON.parse(out) as { '@graph': Array<{ name: string }> })['@graph'][1]?.name).toBe(title);
  });

  it('SD-T7: the English page carries only the English services', () => {
    const ld = buildServicesJsonLd(resumeEn, servicesEn, 'en', SITE);
    expect(servicesOf(ld).map((node) => node.name)).toEqual(['Example website', 'Example API', 'Example audit']);
    const out = serializeJsonLd(ld);
    for (const entry of servicesEs) {
      expect(out).not.toContain(entry.title);
      expect(out).not.toContain(entry.summary);
    }
  });
});
