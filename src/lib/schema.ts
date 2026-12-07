// schema.org JSON-LD: tells search engines and AI assistants who this site is
// about. Built from src/data/site.ts so it never drifts from the page.
import { profile, seo, skills, awards, projects, type Project } from '../data/site';

const SITE = 'https://russelltabata.com';
const PERSON = `${SITE}/#person`;
const abs = (path: string) => new URL(path, SITE).href;
const TEAM = ['utoss-riscv', 'fpga-miner']; // built with others: "contributor", not "author"

const person = {
  '@type': 'Person',
  '@id': PERSON,
  name: profile.name,
  givenName: 'Russell',
  familyName: 'Tabata',
  alternateName: profile.nameJp,
  url: `${SITE}/`,
  image: abs('/photos/russell.webp'),
  description: seo.description,
  jobTitle: 'Computer Engineering Student',
  email: `mailto:${profile.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Toronto', addressRegion: 'ON', addressCountry: 'CA' },
  affiliation: { '@type': 'CollegeOrUniversity', name: 'University of Toronto', url: 'https://www.utoronto.ca/' },
  memberOf: { '@type': 'Organization', name: 'University of Toronto Open Source Society' },
  knowsAbout: ['CPU design', 'Embedded systems', 'FPGA', ...skills.Hardware, ...skills.Languages],
  award: awards.map((a) => `${a.title} (${a.date})`),
  sameAs: Object.values(profile.links),
};

const work = (p: Project) => ({
  '@type': 'CreativeWork',
  name: p.title,
  headline: p.subtitle,
  url: abs(`/projects/${p.slug}/`),
  keywords: p.tech.join(', '),
  ...(p.images?.length && { image: p.images.map(abs) }),
  [TEAM.includes(p.slug) ? 'contributor' : 'author']: { '@id': PERSON },
});

export const homeSchema = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE}/#website`, url: `${SITE}/`, name: profile.name },
    { '@type': 'ProfilePage', url: `${SITE}/`, name: seo.title, isPartOf: { '@id': `${SITE}/#website` }, mainEntity: { '@id': PERSON } },
    person,
    ...projects.map(work),
  ],
});

export const projectSchema = (p: Project) => ({
  '@context': 'https://schema.org',
  '@graph': [
    work(p),
    { '@type': 'Person', '@id': PERSON, name: profile.name, url: `${SITE}/`, sameAs: person.sameAs },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: profile.name, item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: p.title, item: abs(`/projects/${p.slug}/`) },
      ],
    },
  ],
});
