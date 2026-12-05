// Small helpers that turn content fields into display text.
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

/** "2026-11" -> "NOV 2026" */
export const monthLabel = (d: string) => `${MONTHS[parseInt(d.slice(5, 7), 10) - 1]} ${d.slice(0, 4)}`;

/** Research line number as "01". */
export const lineNo = (n: number) => String(n).padStart(2, '0');

/** "Michael Ingrisch" -> "MI" */
export const initials = (name: string) => {
  const w = name.trim().split(/\s+/);
  return (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
};

/** Removes review markers and Markdown syntax from a raw Markdown string. */
export function plain(md: string): string {
  return md
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/%%[\s\S]*?%%/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** The first paragraph of a Markdown body: the teaser of a project page. */
export function teaser(body: string | undefined): string {
  const first = (body || '').split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !p.startsWith('#') && !p.startsWith('<!--'));
  return plain(first || '');
}

/** Link labels for the keys used under links: in project frontmatter. */
const LINK_LABELS: Record<string, string> = {
  project: 'Project website', code: 'Code', thesis: 'Open thesis topic', challenge: 'Challenge website',
  partner: 'Partner', preprint: 'Preprint', paper: 'Paper', data: 'Data',
};
export const linkLabel = (k: string) => LINK_LABELS[k] || k.charAt(0).toUpperCase() + k.slice(1).replace(/_/g, ' ');

/** "/join#x" and "https://..." pass through; bare slugs are project pages. */
export const href = (u: string) => (/^(https?:|mailto:|\/|#)/.test(u) ? u : `/projects/${u}`);
