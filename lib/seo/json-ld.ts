import type { Resume, Service } from '@/lib/api/types';
import type { Lang } from '@/lib/i18n/config';
import { safeHttpUrl } from '@/lib/url';
import { buildDescription, pageUrl } from './metadata';

const SCHEMA_CONTEXT = 'https://schema.org';

/** The `Person` node without `@context`: the root of the profile pages and the first node of the services `@graph`. */
export interface PersonNode {
  '@type': 'Person';
  '@id': string;
  name: string;
  jobTitle: string;
  url: string;
  description: string;
  sameAs: string[];
  address?: { '@type': 'PostalAddress'; addressLocality?: string; addressCountry?: string };
}

export type PersonJsonLd = { '@context': typeof SCHEMA_CONTEXT } & PersonNode;

/** «From X, taxes not included»: the only price shape the API gives. */
export interface ServiceOffer {
  '@type': 'Offer';
  priceSpecification: {
    '@type': 'PriceSpecification';
    minPrice: number;
    priceCurrency: string;
    valueAddedTaxIncluded: false;
  };
}

/** Built from a whitelist: no other key (rating, review, area, phone…) can ever reach it. */
export interface ServiceNode {
  '@type': 'Service';
  name: string;
  description?: string;
  provider: { '@id': string };
  offers?: ServiceOffer;
}

export interface ServicesJsonLd {
  '@context': typeof SCHEMA_CONTEXT;
  '@graph': [PersonNode, ...ServiceNode[]];
}

/** The single IRI of Julio as an entity, shared by the 4 pages so they all describe the same person. */
export function personId(siteUrl: string): string {
  return `${siteUrl}/#person`;
}

/** Public data only: never the email, phone, document or birth date. */
export function personNode(resume: Resume, lang: Lang, siteUrl: string): PersonNode {
  const { name, label, city, countryCode } = resume.profile;
  const sameAs = resume.contact.profiles
    .map((link) => safeHttpUrl(link.url))
    .filter((url): url is string => url !== null);
  const person: PersonNode = {
    '@type': 'Person',
    '@id': personId(siteUrl),
    name,
    jobTitle: label,
    url: pageUrl(siteUrl, { lang, page: 'profile' }),
    description: buildDescription(resume, lang),
    sameAs,
  };
  if (city || countryCode) {
    person.address = {
      '@type': 'PostalAddress',
      ...(city ? { addressLocality: city } : {}),
      ...(countryCode ? { addressCountry: countryCode } : {}),
    };
  }
  return person;
}

/** JSON-LD of the profile pages: one `Person` at the root. */
export function buildPersonJsonLd(resume: Resume, lang: Lang, siteUrl: string): PersonJsonLd {
  return { '@context': SCHEMA_CONTEXT, ...personNode(resume, lang, siteUrl) };
}

function serviceNode(service: Service, providerId: string): ServiceNode | null {
  const name = service.title.trim();
  if (name === '') return null;
  const node: ServiceNode = { '@type': 'Service', name, provider: { '@id': providerId } };
  const description = service.summary.trim();
  if (description !== '') node.description = description;
  if (service.price !== null) {
    node.offers = {
      '@type': 'Offer',
      priceSpecification: {
        '@type': 'PriceSpecification',
        minPrice: service.price.from,
        priceCurrency: service.price.currency,
        valueAddedTaxIncluded: false,
      },
    };
  }
  return node;
}

/** JSON-LD of the services pages: the `Person` and one `Service` per API service (in API order), linked by `@id`. */
export function buildServicesJsonLd(resume: Resume, services: readonly Service[], lang: Lang, siteUrl: string): ServicesJsonLd {
  const providerId = personId(siteUrl);
  const nodes = services.map((service) => serviceNode(service, providerId)).filter((node): node is ServiceNode => node !== null);
  return { '@context': SCHEMA_CONTEXT, '@graph': [personNode(resume, lang, siteUrl), ...nodes] };
}

/** Serializes for an inline `<script>`: `<` is escaped so data can never close the tag. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
