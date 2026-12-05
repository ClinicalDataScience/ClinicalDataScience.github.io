// Checks on the built site in dist/, run after every build.
//   Fails if any page contains an HTML comment (internal remarks must never be published).
//   Fails if an internal link or #anchor does not resolve to a built page or id.
//   Prints the placeholders left on the legal pages (launch blockers).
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

const placeholders = [];
for (const u of ['/impressum', '/datenschutz']) {
  const n = (html.get(u)?.match(/class="ph-text/g) || []).length;
  if (n) placeholders.push(`${u}: ${n} placeholders`);
}
if (placeholders.length) {
  console.log('Launch blockers on the legal pages:');
  placeholders.forEach((p) => console.log(`  ${p}`));
}

if (errors.length) {
  console.error(`\nBuild check failed (${errors.length}):`);
  errors.forEach((e) => console.error(`  ${e}`));
  process.exit(1);
}
console.log(`Build check passed: ${html.size} pages, no comments, all internal links resolve.`);
