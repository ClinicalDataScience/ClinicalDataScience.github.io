// Content collections. The Markdown files stay in content/<folder>/ where they are edited;
// the schemas below follow content/README.md. A file that does not match fails the build.
import { defineCollection, reference } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';
import { FIGURE_NAMES } from './lib/figure-names.mjs';

const figure = z.enum(FIGURE_NAMES as [string, ...string[]]).nullable().default(null);
const md = (folder: string) => glob({ pattern: '*.md', base: `./content/${folder}` });

const research = defineCollection({
  loader: md('research'),
  schema: z.object({
    order: z.number(),
    label: z.string(),
    title: z.string(),
    lead: z.string().optional(),
    summary: z.string(),
    projects: z.array(reference('projects')),
    key_paper: z.string().nullable(),
    figure,
  }),
});

const projects = defineCollection({
  loader: md('projects'),
  schema: z.object({
    title: z.string(),
    subtitle: z.string(),
    featured: z.boolean().default(false),
    research_line: z.number().int().min(1).max(3),
    order: z.number(),
    status: z.enum(['active', 'completed', 'planned']),
    since: z.number().int().optional(),
    people: z.array(reference('team')).default([]),
    // Clinicians from content/collaborators/ who work on the project; listed under People after the team.
    clinicians: z.array(reference('collaborators')).default([]),
    partners: z.array(z.string()).default([]),
    funding: z.string().optional(),
    links: z.record(z.string(), z.string()).default({}),
    key_papers: z.array(z.string()).default([]),
    figure,
  }),
});

const team = defineCollection({
  loader: md('team'),
  schema: z.object({
    name: z.string(),
    role: z.string(),
    order: z.number(),
    status: z.enum(['current', 'alumni']),
    photo: z.string().nullable().default(null),
    email: z.string().email().optional(),
    funding: z.string().optional(),
    now: z.string().optional(),
    now_url: z.string().url().optional(),
    hidden: z.boolean().default(false),
    links: z.record(z.string(), z.string().url()).default({}),
  }),
});

const calls = defineCollection({
  loader: md('calls'),
  schema: z.object({
    title: z.string(),
    organisation: z.string(),
    status: z.enum(['open', 'upcoming', 'closed']),
    deadline: z.preprocess((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : v), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'deadline is YYYY-MM-DD')).optional(),
    deadline_note: z.string().optional(),
    url: z.string().url(),
  }),
});

const collaborators = defineCollection({
  loader: md('collaborators'),
  schema: z.object({
    name: z.string(),
    affiliation: z.string().optional(),
    url: z.string().url().optional(),
    group: z.enum(['clinical', 'department', 'lmu', 'mit', 'external']),
    role: z.string().optional(),
    projects: z.array(reference('projects')).default([]),
    logo: z.string().optional(),
    logo_aspect: z.number().default(4),
    order: z.number(),
  }),
});

const news = defineCollection({
  loader: md('news'),
  schema: z.object({
    date: z.string().regex(/^\d{4}-\d{2}$/, 'date is YYYY-MM, for example 2026-12'),
    link: z.string().optional(),
  }),
});

const join = defineCollection({
  loader: md('join'),
  schema: z.object({
    type: z.string(),
    project: z.string().optional(),
    title: z.string(),
    status: z.enum(['open', 'closed']),
    tags: z.array(z.string()).default([]),
    pdf: z.string().optional(),
    apply: z.string().optional(),
  }),
});

export const collections = { research, projects, team, news, join, collaborators, calls };
