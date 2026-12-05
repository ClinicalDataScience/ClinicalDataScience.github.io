// Finds new publications of the group leader and adds them to content/publications.bib.
//
//   node scripts/update-publications.mjs            report only, changes nothing
//   node scripts/update-publications.mjs --write    add new entries and upgrade preprints
//   node scripts/update-publications.mjs --json     report as JSON (for the weekly skill)
//
// Sources: OpenAlex (journal papers, conference papers, preprints; linked to the ORCID below)
// and the arXiv API (preprints that OpenAlex has not indexed yet). BibTeX comes from doi.org
// (Crossref for journals, DataCite for arXiv).
//
// What is added: journal articles, reviews, full conference papers, book chapters, data papers,
// preprints on arXiv, medRxiv, bioRxiv and Research Square. What is left out: congress abstracts,
// datasets, software, supplementary material, theses, corrections, and any DOI listed in
// content/publications-ignore.txt. Works before SINCE are left out.
//
// A preprint in the bib whose journal version has appeared is upgraded in place: the entry keeps
// its key (so key_paper and key_papers references stay valid) and its featured and line fields.
// Preprint links inside content/*.md are reported with their published version, if one exists.
import fs from 'node:fs';
import path from 'node:path';
import { parseBib } from '../src/lib/bibtex.mjs';

const ORCID = '0000-0003-0268-9078';
const OPENALEX_AUTHOR = 'A5000640247';
const ARXIV_AUTHOR = 'au:Ingrisch';
const AUTHOR_LAST = 'Ingrisch';
const AUTHOR_FULL = /\bMichael\s+(?:[A-Z]\.?\s+)?Ingrisch$/; // arXiv lists full names
const SINCE = 2016;

const root = path.resolve(import.meta.dirname, '..');
const BIB = path.join(root, 'content', 'publications.bib');
const IGNORE = path.join(root, 'content', 'publications-ignore.txt');
const args = new Set(process.argv.slice(2));
const UA = { 'User-Agent': 'cds-website-publications/1.0 (+https://github.com/ClinicalDataScience)' };

// ---------- helpers ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function fetchText(url, headers = {}, tries = 3) {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url, { headers: { ...UA, ...headers }, redirect: 'follow' });
    if (res.ok) return res.text();
    if (res.status === 404) return null;
    await sleep(1500 * (i + 1));
  }
  throw new Error(`Request failed: ${url}`);
}
const fetchJson = async (url) => JSON.parse(await fetchText(url, { Accept: 'application/json' }));

const normDoi = (d) => (d || '').toLowerCase().replace(/^https?:\/\/(dx\.)?doi\.org\//, '').trim();
const arxivId = (s) => (/(?:arxiv\.org\/abs\/|10\.48550\/arxiv\.|arxiv:)(\d{4}\.\d{4,5})/i.exec(s || '') || [])[1] || null;
const words = (t) =>
  (t || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[{}\\]/g, '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
const lastName = (n) => words((n || '').split(/\s+/).pop()).join('');
function jaccard(a, b) {
  const sa = new Set(words(a)), sb = new Set(words(b));
  const inter = [...sa].filter((w) => sb.has(w)).length;
  return inter / (sa.size + sb.size - inter || 1);
}
/** A preprint and its journal version: same first author and clearly overlapping titles (titles often change in review). */
const sameWork = (a, b) => sameTitle(a.title, b.title) || (a.first && a.first === b.first && jaccard(a.title, b.title) >= 0.45);
function sameTitle(a, b) {
  const A = words(a), B = words(b);
  if (!A.length || !B.length) return false;
  if (A.join('') === B.join('')) return true;
  const sa = new Set(A), sb = new Set(B);
  const inter = [...sa].filter((w) => sb.has(w)).length;
  return inter / (sa.size + sb.size - inter) >= 0.85;
}

const PREPRINT_DOI = /^(10\.48550\/|10\.1101\/|10\.21203\/rs\.|10\.64898\/|10\.2139\/ssrn|10\.36227\/techrxiv|10\.20944\/preprints)/;
const isPreprintDoi = (d) => PREPRINT_DOI.test(normDoi(d));
const preprintServer = (doi, source) => {
  const d = normDoi(doi);
  if (d.startsWith('10.48550/')) return 'arXiv';
  if (d.startsWith('10.21203/')) return 'Research Square';
  if (d.startsWith('10.2139/')) return 'SSRN';
  if (/medrxiv/i.test(source || '')) return 'medRxiv';
  if (/biorxiv/i.test(source || '')) return 'bioRxiv';
  return source || 'Preprint';
};

// Congress abstracts carry DOIs too. These patterns catch the ones that appear for this group.
const ABSTRACT_DOI = [/^10\.1055\/s-00\d\d-/, /^10\.58530\//, /^10\.1200\/jco\.\d{4}\.\d+\.\d+_suppl/, /^10\.1289\/isee\./, /^10\.1182\/blood-\d{4}-/];
const KEEP_TYPES = new Set(['article', 'review', 'preprint', 'conference-paper', 'book-chapter', 'data-paper', 'letter']);

function classify(w) {
  const doi = normDoi(w.doi);
  if (w.publication_year < SINCE) return 'before ' + SINCE;
  if (!doi) return 'no DOI';
  if (!KEEP_TYPES.has(w.type)) return `type ${w.type}`;
  if (ABSTRACT_DOI.some((r) => r.test(doi))) return 'congress abstract';
  if (/^(erratum|correction|corrigendum|retraction)\b/i.test(w.title || '')) return 'correction';
  return null;
}

// ---------- sources ----------
async function openalexWorks() {
  const out = [];
  let cursor = '*';
  const select = 'id,doi,title,type,publication_year,primary_location,locations,authorships';
  while (cursor) {
    const d = await fetchJson(`https://api.openalex.org/works?filter=author.id:${OPENALEX_AUTHOR},from_publication_date:${SINCE}-01-01&per-page=200&cursor=${cursor}&select=${select}`);
    out.push(...d.results);
    cursor = d.results.length ? d.meta.next_cursor : null;
  }
  return out.map((w) => {
    const first = lastName(w.authorships?.[0]?.author?.display_name);
    const source = w.primary_location?.source?.display_name || null;
    const doi = normDoi(w.doi) || (arxivId(JSON.stringify(w.locations)) ? `10.48550/arxiv.${arxivId(JSON.stringify(w.locations))}` : '');
    return { from: 'OpenAlex', first, doi, title: (w.title || '').replace(/<[^>]+>/g, ''), type: isPreprintDoi(doi) ? 'preprint' : w.type, publication_year: w.publication_year, source };
  });
}

async function arxivWorks() {
  const xml = await fetchText(`https://export.arxiv.org/api/query?search_query=${encodeURIComponent(ARXIV_AUTHOR)}&sortBy=submittedDate&sortOrder=descending&max_results=100`);
  if (!xml) return [];
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].map(([, e]) => {
    const id = arxivId((/<id>([^<]+)<\/id>/.exec(e) || [])[1]);
    const title = ((/<title>([\s\S]*?)<\/title>/.exec(e) || [])[1] || '').replace(/\s+/g, ' ').trim();
    const year = parseInt(((/<published>(\d{4})/.exec(e) || [])[1]) || '0', 10);
    const authors = [...e.matchAll(/<name>([^<]+)<\/name>/g)].map((m) => m[1]);
    const journalDoi = (/<arxiv:doi[^>]*>([^<]+)<\/arxiv:doi>/.exec(e) || [])[1];
    return { from: 'arXiv', first: lastName(authors[0]), doi: `10.48550/arxiv.${id}`, title, type: 'preprint', publication_year: year, source: 'arXiv', authors, journalDoi: normDoi(journalDoi) };
  }).filter((w) => w.publication_year >= SINCE && w.authors.some((a) => AUTHOR_FULL.test(a.trim()))); // the arXiv author search matches any Ingrisch
}

// ---------- BibTeX for one work ----------
const esc = (s) => s.replace(/\\?&/g, '\\&').replace(/\\?%/g, '\\%').replace(/\\?_/g, '\\_');
function keyFor(entry, taken) {
  const first = (entry.author || '').split(/\s+and\s+/)[0] || 'anon';
  const last = (first.includes(',') ? first.split(',')[0] : first.split(/\s+/).pop()).normalize('NFKD').replace(/[^A-Za-z]/g, '').toLowerCase();
  const stop = new Set(['a', 'an', 'the', 'of', 'for', 'and', 'in', 'on', 'with', 'to', 'from', 'by', 'via', 'using', 'at']);
  const tw = words(entry.title).filter((w) => !stop.has(w)).slice(0, 3).map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  let key = `${last}${tw}${entry.year}`, n = 0;
  while (taken.has(key)) key = `${last}${tw}${entry.year}${String.fromCharCode(97 + n++)}`;
  taken.add(key);
  return key;
}

async function bibtexFor(work) {
  const raw = await fetchText(`https://doi.org/${work.doi}`, { Accept: 'application/x-bibtex; charset=utf-8' });
  const e = raw ? parseBib(raw)[0] : null;
  const pre = work.type === 'preprint' || isPreprintDoi(work.doi);
  const f = {
    title: (e?.title || work.title).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/\[\s*(\d+)\s*([A-Z][a-z]?)\s*\]/g, '[$1$2]').trim(),
    author: (e?.author || '').replace(/\s+/g, ' ').trim(),
    year: e?.year || String(work.publication_year),
  };
  if (!f.author) return null;
  if (pre) {
    const id = arxivId(work.doi);
    if (id) { f.eprint = id; f.archiveprefix = 'arXiv'; }
    else f.howpublished = preprintServer(work.doi, work.source);
  } else if (work.type === 'conference-paper' || work.type === 'book-chapter') {
    f.booktitle = e?.booktitle || e?.journal || e?.series || work.source || '';
  } else {
    f.journal = e?.journal || work.source || '';
  }
  for (const k of ['volume', 'number', 'pages']) if (e?.[k] && !pre) f[k] = e[k].replace(/(\d)\s*[-–]\s*(\d)/, '$1--$2');
  f.doi = work.doi.startsWith('10.48550/arxiv.') ? work.doi.replace('arxiv', 'arXiv') : work.doi;
  const type = pre ? 'misc' : work.type === 'conference-paper' ? 'inproceedings' : work.type === 'book-chapter' ? 'incollection' : 'article';
  return { type, fields: f };
}

function render(key, type, fields) {
  const order = ['title', 'author', 'year', 'journal', 'booktitle', 'howpublished', 'volume', 'number', 'pages', 'eprint', 'archiveprefix', 'doi', 'featured', 'line'];
  const lines = order.filter((k) => fields[k]).map((k) => `  ${k} = ${k === 'year' ? fields[k] : `{${k === 'title' || k === 'journal' || k === 'booktitle' ? esc(fields[k]) : fields[k]}}`}`);
  return `@${type}{${key},\n${lines.join(',\n')}\n}`;
}

// ---------- main ----------
const bibText = fs.readFileSync(BIB, 'utf8');
const bib = parseBib(bibText);
const ignore = new Set(fs.existsSync(IGNORE) ? fs.readFileSync(IGNORE, 'utf8').split('\n').map((l) => normDoi(l.replace(/#.*/, ''))).filter(Boolean) : []);
const isPreprintEntry = (b) => b._type === 'misc' && (isPreprintDoi(b.doi) || b.archiveprefix || /rxiv|research square|preprint/i.test(b.howpublished || ''));

const [oa, ax] = await Promise.all([openalexWorks(), arxivWorks()]);
// arXiv entries that OpenAlex already lists (same arXiv DOI or same title) are dropped.
const works = [...oa];
for (const a of ax) if (!works.some((w) => w.doi === a.doi || sameTitle(w.title, a.title))) works.push(a);

const excluded = {};
const noDoi = [];
const kept = [];
for (const w of works) {
  const why = ignore.has(w.doi) ? 'ignore list' : classify(w);
  if (why === 'no DOI' && KEEP_TYPES.has(w.type)) { noDoi.push(w); continue; }
  if (why) { (excluded[why] ||= []).push(w); continue; }
  kept.push(w);
}
// One work per title: the published version beats its preprint.
const groups = [];
for (const w of kept) {
  const g = groups.find((g) => g.some((x) => sameWork(x, w)));
  g ? g.push(w) : groups.push([w]);
}
const best = groups.map((g) => g.find((w) => w.type !== 'preprint') || g[0]);
const publishedOf = (pre) => kept.find((w) => w.type !== 'preprint' && sameWork(w, pre));

const report = { added: [], upgraded: [], linkUpdates: [], review: [], excluded: Object.fromEntries(Object.entries(excluded).map(([k, v]) => [k, v.length])) };
for (const w of noDoi) if (!bib.some((b) => sameTitle(b.title, w.title))) report.review.push({ doi: null, title: w.title, reason: `no DOI; ${w.source || 'source unknown'}; add by hand if wanted` });
const taken = new Set(bib.map((b) => b._key));
let out = bibText;

for (const w of best) {
  const match = bib.find((b) => normDoi(b.doi) === w.doi || (arxivId(w.doi) && b.eprint === arxivId(w.doi)) || sameTitle(b.title, w.title)
    || ((isPreprintEntry(b) || w.type === 'preprint') && sameWork({ title: b.title, first: lastName((b.author || '').split(/\s+and\s+/)[0].split(',')[0]) }, w)));
  if (match) {
    if (isPreprintEntry(match) && w.type !== 'preprint') {
      const be = await bibtexFor(w);
      if (!be) { report.review.push({ doi: w.doi, title: w.title, reason: 'no BibTeX at doi.org' }); continue; }
      for (const k of ['featured', 'line']) if (match[k]) be.fields[k] = match[k];
      report.upgraded.push({ key: match._key, from: normDoi(match.doi), to: w.doi, title: be.fields.title, venue: be.fields.journal || be.fields.booktitle });
      const start = out.indexOf(`@${match._type}{${match._key},`);
      const end = out.indexOf('\n}', start) + 2;
      out = out.slice(0, start) + render(match._key, be.type, be.fields) + out.slice(end);
    }
    continue;
  }
  const be = await bibtexFor(w);
  if (!be) { report.review.push({ doi: w.doi, title: w.title, reason: 'no BibTeX at doi.org' }); continue; }
  if (!new RegExp(AUTHOR_LAST, 'i').test(be.fields.author)) {
    report.review.push({ doi: w.doi, title: be.fields.title, reason: `${AUTHOR_LAST} not in the author list at doi.org` });
    continue;
  }
  const key = keyFor(be.fields, taken);
  report.added.push({ key, doi: w.doi, year: be.fields.year, type: w.type, title: be.fields.title, venue: be.fields.journal || be.fields.booktitle || be.fields.howpublished || 'arXiv' });
  out = out.trimEnd() + '\n\n' + render(key, be.type, be.fields) + '\n';
}

// Preprint links in the page copy whose published version is known.
for (const file of fs.readdirSync(path.join(root, 'content'), { recursive: true }).filter((f) => f.endsWith('.md'))) {
  const text = fs.readFileSync(path.join(root, 'content', file), 'utf8');
  const seen = new Set();
  for (const m of text.matchAll(/https?:\/\/(?:arxiv\.org\/abs\/[\w.]+|(?:dx\.)?doi\.org\/10\.(?:48550|1101|21203|64898)\/[^\s)>"']+|www\.(?:med|bio)rxiv\.org\/[^\s)>"']+)/g)) {
    if (seen.has(m[0])) continue;
    seen.add(m[0]);
    const doi = arxivId(m[0]) ? `10.48550/arxiv.${arxivId(m[0])}` : normDoi(m[0]);
    const pre = works.find((w) => w.doi === doi) || ax.find((w) => w.doi === doi);
    const pub = (pre && (publishedOf(pre) || (pre.journalDoi && { doi: pre.journalDoi, title: pre.title }))) || null;
    report.linkUpdates.push({ file: `content/${file}`, link: m[0], title: pre?.title || null, published: pub ? `https://doi.org/${pub.doi}` : null, venue: pub?.source || null });
  }
}

if (args.has('--write') && (report.added.length || report.upgraded.length)) fs.writeFileSync(BIB, out);

if (args.has('--json')) console.log(JSON.stringify(report, null, 2));
else {
  const p = (label, list, fmt) => { console.log(`\n${label} (${list.length})`); list.forEach((x) => console.log('  ' + fmt(x))); };
  console.log(`Sources: ${oa.length} works in OpenAlex since ${SINCE}, ${ax.length} on arXiv.`);
  p(args.has('--write') ? 'Added' : 'New, would be added', report.added, (x) => `${x.year} ${x.key}  ${x.title.slice(0, 90)}  [${x.venue}]`);
  p(args.has('--write') ? 'Upgraded from preprint' : 'Preprints with a published version, would be upgraded', report.upgraded, (x) => `${x.key}  ${x.from} -> ${x.to}  [${x.venue}]`);
  p('Preprint links in content/', report.linkUpdates, (x) => `${x.file}  ${x.link}  ${x.published ? '-> published: ' + x.published : '(no published version found)'}`);
  p('Needs a look', report.review, (x) => `${x.doi}  ${x.title?.slice(0, 80)}  (${x.reason})`);
  console.log('\nLeft out:', Object.entries(report.excluded).map(([k, v]) => `${k}: ${v}`).join(', '));
}
