import { getCollection, type CollectionEntry } from 'astro:content';
import { doiUrl, url } from './utils';
// Raw text, used only to skip Astro's "collection is empty" warning while no posters exist yet.
import postersRaw from '../content/posters.yaml?raw';

export type Publication = CollectionEntry<'publications'>;
export type Poster = CollectionEntry<'posters'>;
export type Person = CollectionEntry<'people'>;
export type NewsItem = CollectionEntry<'news'>;
export type ResearchArea = CollectionEntry<'research'>;

const byYearThenTitle = (a: Publication, b: Publication) =>
  b.data.year - a.data.year || a.data.title.localeCompare(b.data.title);

let warned = false;
async function allPublications(): Promise<Publication[]> {
  const all = (await getCollection('publications')).sort(byYearThenTitle);
  if (!warned) {
    warned = true;
    const review = all.filter((p) => p.data.lab === 'review');
    if (review.length) {
      console.warn(
        `\n[AIM Lab] ${review.length} publication(s) need review and are hidden from the site ` +
          `(set lab: confirmed or lab: prior in src/content/publications.yaml):\n` +
          review.map((p) => `  - ${p.id}: ${p.data.title}`).join('\n') + '\n',
      );
    }
  }
  return all;
}

/** AIM Lab publications — only entries whose lab contribution is confirmed. */
export async function getLabPublications(): Promise<Publication[]> {
  return (await allPublications()).filter((p) => p.data.lab === 'confirmed');
}

/** The PI's publications from before AIM Lab. */
export async function getPriorPublications(): Promise<Publication[]> {
  return (await allPublications()).filter((p) => p.data.lab === 'prior');
}

/** AIM Lab conference posters & presentations, newest first. */
export async function getPosters(): Promise<Poster[]> {
  if (!/^\s*-\s/m.test(postersRaw)) return [];
  const all = await getCollection('posters');
  return all.sort(
    (a, b) => b.data.year - a.data.year || a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

export function groupByYear<T extends { data: { year: number } }>(items: T[]): [number, T[]][] {
  const map = new Map<number, T[]>();
  for (const p of items) {
    if (!map.has(p.data.year)) map.set(p.data.year, []);
    map.get(p.data.year)!.push(p);
  }
  return [...map.entries()].sort((a, b) => b[0] - a[0]);
}

/** AIM Lab outputs (confirmed publications + posters) linked to a research area. */
export async function getOutputsForArea(areaId: string) {
  const pubs = (await getLabPublications()).filter((p) => p.data.researchAreas.includes(areaId));
  const posters = (await getPosters()).filter((p) => p.data.researchAreas.includes(areaId));
  return { pubs, posters, count: pubs.length + posters.length };
}

export async function getNews(): Promise<NewsItem[]> {
  const all = await getCollection('news', ({ data }) => !data.draft);
  return all.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getResearch(): Promise<ResearchArea[]> {
  const all = await getCollection('research', ({ data }) => !data.draft);
  return all.sort((a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title));
}

export const GROUP_LABELS: Record<Person['data']['group'], string> = {
  pi: 'Principal Investigator',
  student: 'Current Students',
  alumni: 'Alumni',
};

export const GROUP_ORDER: Person['data']['group'][] = ['pi', 'student', 'alumni'];

export async function getPeople(): Promise<Person[]> {
  const all = await getCollection('people', ({ data }) => !data.draft);
  return all.sort(
    (a, b) =>
      GROUP_ORDER.indexOf(a.data.group) - GROUP_ORDER.indexOf(b.data.group) ||
      a.data.order - b.data.order ||
      a.data.name.localeCompare(b.data.name, 'ko'),
  );
}

export const NEWS_LABELS: Record<NewsItem['data']['category'], string> = {
  publication: 'Publication',
  award: 'Award',
  conference: 'Conference',
  member: 'People',
  announcement: 'Announcement',
  activity: 'Lab life',
  achievement: 'Achievement',
};
