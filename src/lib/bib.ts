// Reads content/publications.bib. Small on purpose: handles the fields the site shows.
// Fields used: title, author, year, journal / booktitle / publisher / howpublished, doi, url,
// featured = {true}, line = {01..03}.
import raw from '../../content/publications.bib?raw';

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

const ACCENT: Record<string, string> = { '"': '̈', "'": '́', '`': '̀', '^': '̂', '~': '̃', '=': '̄', '.': '̇', u: '̆', v: '̌', H: '̋', c: '̧', k: '̨' };
const SYMBOL: Record<string, string> = { ss: 'ß', l: 'ł', L: 'Ł', o: 'ø', O: 'Ø', ae: 'æ', AE: 'Æ', aa: 'å', AA: 'Å', i: 'ı', '&': '&', '%': '%', _: '_' };

/** LaTeX to plain Unicode text, for the accents and braces found in reference managers' exports. */
export function delatex(s: string): string {
  return s
    .replace(/\\([`'^"~=.uvHck])\s*\{?\\?([A-Za-z])\}?/g, (_, a, ch) => (ch + ACCENT[a]).normalize('NFC'))
    .replace(/\\(ss|ae|AE|aa|AA|[lLoOi])(?![A-Za-z])\s*/g, (_, k) => SYMBOL[k])
    .replace(/\\([&%_])/g, '$1')
    .replace(/\\textendash\b\s*|--/g, '–')
    .replace(/\\[a-zA-Z]+\s*/g, '')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function readValue(s: string, i: number): [string, number] {
  if (s[i] === '{') {
    let d = 0, j = i;
    for (; j < s.length; j++) {
      if (s[j] === '{') d++;
      else if (s[j] === '}' && --d === 0) break;
    }
    return [s.slice(i + 1, j), j + 1];
  }
  if (s[i] === '"') {
    let j = i + 1;
    while (j < s.length && !(s[j] === '"' && s[j - 1] !== '\\')) j++;
    return [s.slice(i + 1, j), j + 1];
  }
  const m = /^[^,}\s]+/.exec(s.slice(i));
  return [m ? m[0] : '', i + (m ? m[0].length : 0)];
}

export function parseBib(text: string): Record<string, string>[] {
  const out: Record<string, string>[] = [];
  const head = /@(\w+)\s*\{\s*([^,\s]+)\s*,/g;
  let m: RegExpExecArray | null;
  while ((m = head.exec(text))) {
    const e: Record<string, string> = { _type: m[1].toLowerCase(), _key: m[2] };
    let i = head.lastIndex;
    for (;;) {
      while (i < text.length && /[\s,]/.test(text[i])) i++;
      if (i >= text.length || text[i] === '}') break;
      const f = /^([A-Za-z_-]+)\s*=\s*/.exec(text.slice(i));
      if (!f) throw new Error(`publications.bib: cannot read a field in entry ${e._key}`);
      i += f[0].length;
      const [v, j] = readValue(text, i);
      e[f[1].toLowerCase()] = v;
      i = j;
    }
    head.lastIndex = i;
    out.push(e);
  }
  return out;
}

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
