// Reads content/site.yml: the group name, the home page hero and page intros, links.
import raw from '../../content/site.yml?raw';
import { parse } from 'yaml';
import { z } from 'astro/zod';
import { FIGURE_NAMES } from './figure-names.mjs';

const intro = z.object({ kicker: z.string(), title: z.string(), lead: z.string() });

const schema = z.object({
  name: z.string(),
  unit: z.string(),
  unit_url: z.string().url(),
  kicker: z.string(),
  hero: z.string(),
  lead: z.string(),
  // Optional position line under the lead: one or two sentences and a link to the paper that argues them.
  position: z.object({ text: z.string(), link_label: z.string(), url: z.string().url() }).optional(),
  hero_figure: z.enum(FIGURE_NAMES as [string, ...string[]]).nullable(),
  links: z.object({
    github: z.string().url().nullable().optional(),
    scholar: z.string().url().nullable().optional(),
    contact: z.string().nullable().optional(),
    imprint: z.string().url(),
    privacy: z.string().url(),
  }),
  join: intro.extend({
    apply_note: z.string().optional(),
    other_ways: z.array(z.object({ label: z.string(), title: z.string(), text: z.string() })).default([]),
  }),
});

const parsed = schema.safeParse(parse(raw));
if (!parsed.success) {
  throw new Error(`content/site.yml does not match the schema:\n${parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n')}`);
}
export const site = parsed.data;
