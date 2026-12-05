// Collections, sorted the way every page shows them.
import { getCollection } from 'astro:content';

export const getResearch = async () => (await getCollection('research')).sort((a, b) => a.data.order - b.data.order);
export const getProjects = async () =>
  (await getCollection('projects')).sort((a, b) => a.data.research_line - b.data.research_line || a.data.order - b.data.order);
export const getTeam = async () => (await getCollection('team')).sort((a, b) => a.data.order - b.data.order);
export const getNews = async () => (await getCollection('news')).sort((a, b) => b.data.date.localeCompare(a.data.date) || b.id.localeCompare(a.id));
export const getTopics = async () => (await getCollection('join')).filter((t) => t.data.status === 'open').sort((a, b) => a.id.localeCompare(b.id));

/** Research line title by number (1, 2, 3). */
export async function lineTitles() {
  return Object.fromEntries((await getResearch()).map((r) => [r.data.order, r.data.title])) as Record<number, string>;
}
