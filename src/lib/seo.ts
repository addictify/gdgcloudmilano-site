// Structured data shared by several pages: one Organization node with a stable @id,
// referenced from every Event instead of being repeated with different fields.
import { community, SITE_URL } from './data';

type Node = Record<string, unknown>;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

const links = community.links;

/** Pointer to the Organization node, for `organizer` and `publisher`. */
export const orgRef = (): Node => ({ '@type': 'Organization', '@id': ORG_ID, name: community.name, url: `${SITE_URL}/` });

/** Another chapter or partner: a name only, we do not guess its URL. */
export const otherOrg = (name: string): Node => ({ '@type': 'Organization', name });

/** `organizer` value for an event, host chapter first. */
export function organizersOf(names: string[]): Node[] {
  return names.map((n) => (n === community.name ? orgRef() : otherOrg(n)));
}

/** The full Organization node. Emitted on the home page and on /about/. */
export function organizationNode(): Node {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    name: community.name,
    alternateName: [
      'GDG Cloud Milan',
      'Google Developer Group Cloud Milano',
      'Google Cloud Developer Community Milano',
      'GCDC Milano',
    ],
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icon-512.png`,
    image: `${SITE_URL}/og-image.png`,
    description: community.description,
    slogan: community.tagline,
    email: links.email,
    // Date of the first meetup. The year is the only founding fact the data confirms.
    foundingDate: String(community.history.foundedYear),
    address: { '@type': 'PostalAddress', addressLocality: 'Milano', addressRegion: 'MI', addressCountry: 'IT' },
    areaServed: { '@type': 'City', name: 'Milan', sameAs: 'https://www.wikidata.org/wiki/Q490' },
    memberOf: {
      '@type': 'Organization',
      name: 'Google Developer Groups',
      sameAs: ['https://www.wikidata.org/wiki/Q5883473', 'https://developers.google.com/community/gdg'],
    },
    knowsAbout: ['Google Cloud', 'Cloud computing', 'Machine learning', 'Generative AI', 'DevOps', 'Kubernetes'],
    sameAs: [links.gdg, links.linkedin, links.telegram, links.instagram, links.x, links.meetup].filter(Boolean),
  };
}

export function websiteNode(): Node {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: community.name,
    url: `${SITE_URL}/`,
    inLanguage: ['en', 'it'],
    publisher: { '@id': ORG_ID },
  };
}

/** BreadcrumbList from the same items the Breadcrumbs component shows. The last item is the current page. */
export function breadcrumbNode(items: { label: string; href?: string }[], currentPath: string): Node {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.label,
      item: `${SITE_URL}${item.href ?? currentPath}`,
    })),
  };
}

/** FAQPage from question and answer pairs. Answers are plain text. */
export function faqNode(items: { q: string; a: string }[], lang: 'en' | 'it'): Node {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: lang,
    mainEntity: items.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}
