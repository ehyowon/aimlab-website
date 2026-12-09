import config from '../data/site-config.json';

type Str = string | null;

/** Shape of src/data/site-config.json (fields set to null are hidden). */
export interface SiteConfig {
  lab: {
    name: string; fullName: Str; tagline: string; description: string;
    university: string; universityShort: string; universityUrl: string;
    department: string; departmentUrl: Str; campus: string; city: string; country: string;
  };
  contact: {
    email: Str; piName: string; piTitle: string; piEmail: Str; office: Str; phone: Str;
    addressLines: string[]; mapUrl: string; mapEmbedUrl: string;
  };
  links: { googleScholar: Str; github: Str; piWebsite: Str };
  recruitment: {
    enabled: boolean; showOnAllPages: boolean; badge: string; intake: Str; title: string;
    description: Str; buttonText: Str; buttonUrl: Str;
  };
  publications: { highlightAuthors: string[] };
  navigation: { label: string; href: string }[];
  seo: { defaultTitle: string; titleTemplate: string; ogImage: string; locale: string };
}

export const site = config as unknown as SiteConfig;

/**
 * Prefix an internal path with the deployment base path, so links keep
 * working when the site is served from a GitHub Pages sub-path
 * (e.g. https://user.github.io/aimlab/). External URLs, mailto: and
 * anchors are returned unchanged.
 */
export function url(path: string | null | undefined): string {
  if (!path) return '#';
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}` || '/';
}

/** True when `href` is the current page (or a parent section of it). */
export function isActive(href: string, pathname: string): boolean {
  const strip = (p: string) => p.replace(/\/+$/, '') || '/';
  const target = strip(url(href));
  const current = strip(pathname);
  if (target === strip(url('/'))) return current === target;
  return current === target || current.startsWith(`${target}/`);
}

const dateFmt = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const monthFmt = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' });

// en-GB writes September as "Sept"; use the usual three-letter form.
export const formatDate = (d: Date) => dateFmt.format(d).replace('Sept', 'Sep');
export const formatMonth = (d: Date) => monthFmt.format(d).replace('Sept', 'Sep');
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

type NewsDate = { date: Date; precision: 'year' | 'month' | 'day' };
/** News dates: "9 Dec 2026", "Dec 2025" (month known) or "2025" (year known). */
export const newsDate = (d: NewsDate) =>
  d.precision === 'year' ? String(d.date.getUTCFullYear()) : d.precision === 'month' ? formatMonth(d.date) : formatDate(d.date);
export const newsIsoDate = (d: NewsDate) =>
  d.precision === 'year' ? String(d.date.getUTCFullYear()) : d.precision === 'month' ? isoDate(d.date).slice(0, 7) : isoDate(d.date);

/** The lab contact email: lab address if set, otherwise the PI's. */
export const contactEmail = (): string | null => site.contact.email ?? site.contact.piEmail ?? null;


export const doiUrl = (doi: string) => `https://doi.org/${doi}`;
