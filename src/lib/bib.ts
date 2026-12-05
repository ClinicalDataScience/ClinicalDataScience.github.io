// Reads content/publications.bib. Small on purpose: handles the fields the site shows.
// Fields used: title, author, year, journal / booktitle / publisher / howpublished, doi, url,
// featured = {true}, line = {01..03}.
import raw from '../../content/publications.bib?raw';
import { parseBib, delatex } from './bibtex.mjs';

export type Pub = {
  key: string;
  type: string;
  title: string;
  authors: string[];
  year: number;
  venue: string;
  href: string | null;
  featured: boolean;
  line: number | null;
};

function author(a: string): string {
  const t = delatex(a);
  if (!t.includes(',')) return t;
  const [last, first] = t.split(',').map((x) => x.trim());
  const initials = first.split(/[\s-]+/).filter(Boolean).map((p) => p[0]).join('');
  return `${last} ${initials}`;
}

function toPub(e: Record<string, string>): Pub {
  const doi = e.doi?.trim();
  const year = parseInt(e.year, 10);
  if (!e.title || !year) throw new Error(`publications.bib: entry ${e._key} needs a title and a year`);
  const line = e.line ? parseInt(e.line, 10) : null;
  if (line !== null && !(line >= 1 && line <= 3)) throw new Error(`publications.bib: entry ${e._key} has line = {${e.line}}; use 01, 02 or 03`);
  let venue = delatex(e.journal || e.booktitle || e.howpublished || e.publisher || '');
  if (!venue && e.archiveprefix) venue = `${delatex(e.archiveprefix)} preprint`;
  if (!venue && /arxiv/i.test(`${e.url || ''} ${e.doi || ''}`)) venue = 'arXiv preprint';
  return {
    key: e._key,
    type: e._type,
    title: delatex(e.title).replace(/\.$/, ''),
    authors: (e.author || '').split(/\s+and\s+/).filter(Boolean).map(author),
    year,
    venue,
    href: doi ? `https://doi.org/${doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '')}` : e.url || null,
    featured: /^(true|yes|1)$/i.test(e.featured || ''),
    line,
  };
}

let cache: Pub[] | null = null;
/** All publications, newest first. */
export function publications(): Pub[] {
  if (!cache) {
    cache = parseBib(raw).map(toPub).sort((a, b) => b.year - a.year || a.title.localeCompare(b.title));
  }
  return cache;
}

export function byKey(key: string): Pub | undefined {
  return publications().find((p) => p.key === key);
}

/** Author list for display: all up to eight names, otherwise the first six, an ellipsis and the last. */
export function authorList(a: string[]): string {
  return a.length <= 8 ? a.join(', ') : `${a.slice(0, 6).join(', ')}, …, ${a[a.length - 1]}`;
}
