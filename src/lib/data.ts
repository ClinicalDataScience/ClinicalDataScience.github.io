// Collections, sorted the way every page shows them.
import { getCollection } from 'astro:content';

export const getResearch = async () => (await getCollection('research')).sort((a, b) => a.data.order - b.data.order);
export const getProjects = async () =>
  (await getCollection('projects')).sort((a, b) => a.data.research_line - b.data.research_line || a.data.order - b.data.order);
/** Team members shown on the site (hidden: true leaves a person out everywhere, including project pages). */
export const getTeam = async () => (await getCollection('team')).filter((p) => !p.data.hidden).sort((a, b) => a.data.order - b.data.order);
/** Calls that are open or upcoming. An open call drops off once its deadline has passed (at the next build). */
export const getCalls = async () => {
  const today = new Date().toISOString().slice(0, 10);
  return (await getCollection('calls'))
    .filter((c) => c.data.status !== 'closed' && !(c.data.deadline && c.data.deadline < today))
    .sort((a, b) => (a.data.status === b.data.status ? (a.data.deadline || '9').localeCompare(b.data.deadline || '9') : a.data.status === 'open' ? -1 : 1));
};
export const getCollaborators = async () => (await getCollection('collaborators')).sort((a, b) => a.data.order - b.data.order);
/** A person gets a personal page at /team/<file name> when their file has text below the frontmatter. */
export const hasPage = (p: { body?: string }) => (p.body || '').replace(/<!--[\s\S]*?-->/g, '').replace(/%%[\s\S]*?%%/g, '').trim().length > 0;
export const getNews = async () => (await getCollection('news')).sort((a, b) => b.data.date.localeCompare(a.data.date) || b.id.localeCompare(a.id));
export const getTopics = async () => (await getCollection('join')).filter((t) => t.data.status === 'open').sort((a, b) => a.id.localeCompare(b.id));

/** Research line title by number (1, 2, 3). */
export async function lineTitles() {
  return Object.fromEntries((await getResearch()).map((r) => [r.data.order, r.data.title])) as Record<number, string>;
}
