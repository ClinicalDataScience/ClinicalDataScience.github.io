// Checks on the built site in dist/, run after every build.
//   Fails if any page contains an HTML comment (internal remarks must never be published).
//   Fails if an internal link or #anchor does not resolve to a built page or id.
//   Fails if robots.txt, the sitemap or the Search Console verification file is missing,
//   or the sitemap and the indexable pages differ.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(import.meta.dirname, '..', 'dist');
const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) pages.push(p);
  }
})(dist);

const urlOf = (file) => '/' + path.relative(dist, file).replace(/index\.html$/, '').replace(/\.html$/, '');
const html = new Map(pages.map((p) => [urlOf(p).replace(/\/$/, '') || '/', fs.readFileSync(p, 'utf8')]));
const ids = new Map([...html].map(([u, h]) => [u, new Set([...h.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))]));
const errors = [];

for (const [url, h] of html) {
  if (h.includes('<!--')) errors.push(`${url}: contains an HTML comment`);
  if (/%%/.test(h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ''))) errors.push(`${url}: contains a %% review marker`);
  for (const m of h.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const link = m[1];
    if (/^(https?:|mailto:|data:|tel:)/.test(link)) continue;
    const abs = new URL(link, `https://site${url.endsWith('/') ? url : url + '/'}`);
    const target = decodeURIComponent(abs.pathname).replace(/\/$/, '') || '/';
    const hash = abs.hash.slice(1);
    const isPage = html.has(target);
    const isFile = !isPage && fs.existsSync(path.join(dist, target)) && fs.statSync(path.join(dist, target)).isFile();
    if (!isPage && !isFile) { errors.push(`${url}: link to ${link} does not resolve`); continue; }
    if (hash && isPage && !ids.get(target).has(hash)) errors.push(`${url}: link to ${link}: no id "${hash}" on ${target}`);
  }
}

// Search engines: robots.txt must point to the sitemap, and the sitemap must list exactly the indexable pages.
const robotsFile = path.join(dist, 'robots.txt');
const indexFile = path.join(dist, 'sitemap-index.xml');
if (!fs.existsSync(robotsFile)) errors.push('robots.txt is missing');
else if (!/^Sitemap: https:\/\/clinicaldatascience\.github\.io\/sitemap-index\.xml$/m.test(fs.readFileSync(robotsFile, 'utf8')))
  errors.push('robots.txt does not point to sitemap-index.xml');
// Search Console stays verified only while its file is served.
if (!fs.readdirSync(dist).some((f) => /^google[0-9a-f]+\.html$/.test(f))) errors.push('Google Search Console verification file is missing');
if (!fs.existsSync(indexFile)) errors.push('sitemap-index.xml is missing');
else {
  const listed = new Set();
  for (const [, loc] of fs.readFileSync(indexFile, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const part = path.join(dist, new URL(loc).pathname);
    if (!fs.existsSync(part)) { errors.push(`sitemap-index.xml: ${loc} is missing`); continue; }
    for (const [, url] of fs.readFileSync(part, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)) listed.add(new URL(url).pathname.replace(/\/$/, '') || '/');
  }
  // Google Search Console verification files (public/google*.html) are not pages.
  const indexable = [...html]
    .filter(([u, h]) => !/^\/google[0-9a-f]+$/.test(u) && !/<meta name="robots" content="noindex">/.test(h))
    .map(([u]) => u);
  for (const u of indexable) if (!listed.has(u)) errors.push(`sitemap: ${u} is not listed`);
  for (const u of listed) if (!indexable.includes(u)) errors.push(`sitemap: ${u} is listed but not an indexable page`);
}

if (errors.length) {
  console.error(`\nBuild check failed (${errors.length}):`);
  errors.forEach((e) => console.error(`  ${e}`));
  process.exit(1);
}
console.log(`Build check passed: ${html.size} pages, no comments, all internal links resolve, sitemap and robots.txt in place.`);
