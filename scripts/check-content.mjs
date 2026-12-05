// Checks on content/ that run before the build, locally and in CI.
//   Fails if a review marker %% ... %% is left in any file.
//   Fails if publications.bib holds a local file path (the file = {...} field of Zotero exports).
//   Prints every open <!-- verify ... --> and <!-- TODO ... --> comment: the launch checklist.
// Frontmatter is validated by the build itself (src/content.config.ts).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', 'content');
const files = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(md|yml|yaml|bib)$/.test(e.name) && e.name !== 'README.md') files.push(p);
  }
})(root);

const rel = (p) => path.relative(path.resolve(root, '..'), p);
const lineOf = (text, i) => text.slice(0, i).split('\n').length;
const markers = [];
const open = [];
const localPaths = [];

for (const f of files.sort()) {
  const text = fs.readFileSync(f, 'utf8');
  markers.push(...new Set([...text.matchAll(/%%/g)].map((m) => `${rel(f)}:${lineOf(text, m.index)}`)));
  for (const m of text.matchAll(/<!--\s*([\s\S]*?)-->/g)) {
    if (/^(verify|TODO)/i.test(m[1])) open.push(`${rel(f)}:${lineOf(text, m.index)}  ${m[1].replace(/\s+/g, ' ').trim()}`);
  }
  if (f.endsWith('.bib')) {
    const at = new Set([...text.matchAll(/^\s*file\s*=|\/Users\/|[A-Z]:\\\\/gm)].map((m) => `${rel(f)}:${lineOf(text, m.index)}`));
    localPaths.push(...at);
  }
  for (const m of text.matchAll(/^%\s*(TODO.*)$/gm)) open.push(`${rel(f)}:${lineOf(text, m.index)}  ${m[1].trim()}`);
}

console.log(`Open verify and TODO comments (${open.length}): resolve these before launch.`);
for (const o of open) console.log(`  ${o}`);

if (localPaths.length) {
  console.error(`\nLocal file paths in the bibliography (${localPaths.length}). Delete the file = {...} field of these entries:`);
  for (const m of localPaths) console.error(`  ${m}`);
}
if (markers.length) {
  console.error(`\nReview markers %% left in content/ (${markers.length}). Resolve the comment, then delete it:`);
  for (const m of markers) console.error(`  ${m}`);
}
if (markers.length || localPaths.length) process.exit(1);
console.log('\nNo %% review markers in content/, no local file paths in the bibliography.');
