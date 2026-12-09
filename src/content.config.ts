/**
 * Content collections — the "database" of the website.
 *
 * Each collection reads plain files from src/content/. The schemas below
 * describe which fields every entry may have; the build fails with a clear
 * message if a required field is missing or misspelled.
 *
 * Files whose name starts with an underscore (e.g. _template.md) are ignored,
 * so you can keep copy-and-paste templates next to the real content.
 */
import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';

const optionalUrl = z.string().url().nullish();

/* ------------------------------------------------------------------ */
/* Research areas — one Markdown file per area                         */
/* ------------------------------------------------------------------ */
const research = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/research' }),
  schema: z.object({
    title: z.string(),
    order: z.number().default(100),
    summary: z.string(),
    keywords: z.array(z.string()).default([]),
    /** Image in /public (e.g. /images/research/qmri.jpg). If omitted, a generated scientific illustration is used. */
    image: z.string().nullish(),
    imageAlt: z.string().nullish(),
    /** Generated illustration used when no image is given: kspace | relaxation | fibers | network | voxels */
    visual: z.enum(['kspace', 'relaxation', 'fibers', 'network', 'voxels']).default('voxels'),
    /**
     * Ids of the PI's publications from BEFORE AIM Lab (lab: prior) that give
     * background for this area. They are labelled as prior work, never as lab output.
     * AIM Lab's own outputs are linked from the other side: set `researchAreas`
     * on a poster or on a confirmed lab publication.
     */
    priorPublications: z.array(z.string()).default([]),
    projects: z
      .array(
        z.object({
          title: z.string(),
          description: z.string().nullish(),
          status: z.string().nullish(),
          url: optionalUrl,
        }),
      )
      .default([]),
    draft: z.boolean().default(false),
  }),
});

/* ------------------------------------------------------------------ */
/* People — one Markdown file per person; body = biography             */
/* ------------------------------------------------------------------ */
/** pi = Principal Investigator · student = Current Students · alumni = Alumni */
export const PEOPLE_GROUPS = ['pi', 'student', 'alumni'] as const;

const people = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(),
    nameNative: z.string().nullish(),
    group: z.enum(PEOPLE_GROUPS),
    /** Shown for the PI. Leave empty for students/alumni unless confirmed. */
    position: z.string().nullish(),
    order: z.number().default(100),
    photo: z.string().nullish(),
    email: z.string().email().nullish(),
    website: optionalUrl,
    scholar: optionalUrl,
    linkedin: optionalUrl,
    github: optionalUrl,
    interests: z.array(z.string()).default([]),
    /** Optional CV-style lists for the PI (kept for reference; not currently displayed) */
    appointments: z.array(z.object({ period: z.string(), role: z.string(), place: z.string() })).default([]),
    education: z
      .array(z.object({ period: z.string(), degree: z.string(), place: z.string(), note: z.string().nullish() }))
      .default([]),
    awards: z.array(z.object({ year: z.string(), title: z.string() })).default([]),
    cv: optionalUrl,
    draft: z.boolean().default(false),
  }),
});

/* ------------------------------------------------------------------ */
/* Publications — one YAML list, newest entries anywhere (auto-sorted)  */
/* ------------------------------------------------------------------ */
export const LAB_STATUS = ['confirmed', 'prior', 'review'] as const;

const publications = defineCollection({
  loader: file('./src/content/publications.yaml'),
  schema: z.object({
    /**
     * confirmed – AIM Lab output (lab contribution confirmed) → shown as lab work
     * prior     – the PI's work before AIM Lab → only as background on Research pages
     * review    – connection to AIM Lab unclear → hidden, listed in the build log
     */
    lab: z.enum(LAB_STATUS).default('review'),
    researchAreas: z.array(z.string()).default([]),
    title: z.string(),
    authors: z.array(z.string()).min(1),
    venue: z.string(),
    year: z.number().int(),
    volume: z.string().nullish(),
    pages: z.string().nullish(),
    doi: z.string().nullish(),
    url: optionalUrl,
    pdf: z.string().nullish(),
    code: optionalUrl,
    thumbnail: z.string().nullish(),
    category: z.enum(['journal', 'conference', 'review', 'preprint', 'book', 'other']).default('journal'),
    note: z.string().nullish(),
    equalContribution: z.array(z.string()).default([]),
  }),
});

/* ------------------------------------------------------------------ */
/* Conference posters & presentations — AIM Lab outputs                */
/* ------------------------------------------------------------------ */
const posters = defineCollection({
  loader: file('./src/content/posters.yaml'),
  schema: z.object({
    /** Exact title, as submitted */
    title: z.string(),
    /** Authors in their original order, spelled as on the poster */
    authors: z.array(z.string()).min(1),
    conference: z.string(),
    year: z.number().int(),
    type: z.enum(['poster', 'oral', 'presentation']).default('poster'),
    /** Presentation format as printed in the programme, e.g. "Printed Poster", "E-poster" */
    format: z.string().nullish(),
    /** Abstract / submission ID, e.g. "2026_KA-079" */
    abstractId: z.string().nullish(),
    location: z.string().nullish(),
    /** Optional image in /public, e.g. /images/posters/2026-ismrm.jpg */
    thumbnail: z.string().nullish(),
    /** Optional PDF in /public (e.g. /posters/2026-ismrm.pdf) or a full URL */
    pdf: z.string().nullish(),
    url: optionalUrl,
    researchAreas: z.array(z.string()).default([]),
    note: z.string().nullish(),
    order: z.number().default(100),
  }),
});

/* ------------------------------------------------------------------ */
/* News — one Markdown file per item                                    */
/* ------------------------------------------------------------------ */
const news = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    /** YYYY-MM-DD; or "YYYY-MM" (e.g. "2025-12") or a year (e.g. 2025) when the exact day is not known */
    date: z.union([
      z.number().int().min(1900).max(2100),
      z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/),
      z.coerce.date(),
    ]),
    category: z
      .enum(['publication', 'award', 'conference', 'member', 'announcement', 'activity', 'achievement'])
      .default('announcement'),
    description: z.string(),
    image: z.string().nullish(),
    imageAlt: z.string().nullish(),
    link: optionalUrl,
    linkText: z.string().nullish(),
    draft: z.boolean().default(false),
  }).transform((d) => ({
    ...d,
    /** true when only the year is known — shown as "2025" */
    /** how precisely the date is known: shown as "2025", "Dec 2025" or "9 Dec 2026" */
    precision: (typeof d.date === 'number' ? 'year' : typeof d.date === 'string' ? 'month' : 'day') as 'year' | 'month' | 'day',
    date:
      typeof d.date === 'number'
        ? new Date(Date.UTC(d.date, 0, 1))
        : typeof d.date === 'string'
          ? new Date(Date.UTC(Number(d.date.slice(0, 4)), Number(d.date.slice(5, 7)) - 1, 1))
          : d.date,
  })),
});

/* ------------------------------------------------------------------ */
/* Long-form pages (Join Us text, lab introduction)                     */
/* ------------------------------------------------------------------ */
const pages = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    lead: z.string().nullish(),
    opportunities: z
      .array(
        z.object({
          level: z.string(),
          status: z.string(),
          description: z.string(),
        }),
      )
      .default([]),
    skills: z.array(z.string()).default([]),
    steps: z.array(z.object({ title: z.string(), description: z.string() })).default([]),
  }),
});

export const collections = { research, people, publications, posters, news, pages };

