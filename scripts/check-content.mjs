// Checks on content/ that run before the build, locally and in CI.
//   Fails if a review marker %% ... %% is left in any file.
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

for (const f of files.sort()) {
  const text = fs.readFileSync(f, 'utf8');
  for (const m of text.matchAll(/%%/g)) markers.push(`${rel(f)}:${lineOf(text, m.index)}`);
  for (const m of text.matchAll(/<!--\s*([\s\S]*?)-->/g)) {
    if (/^(verify|TODO)/i.test(m[1])) open.push(`${rel(f)}:${lineOf(text, m.index)}  ${m[1].replace(/\s+/g, ' ').trim()}`);
  }
  for (const m of text.matchAll(/^%\s*(TODO.*)$/gm)) open.push(`${rel(f)}:${lineOf(text, m.index)}  ${m[1].trim()}`);
}

console.log(`Open verify and TODO comments (${open.length}): resolve these before launch.`);
for (const o of open) console.log(`  ${o}`);

if (markers.length) {
  console.error(`\nReview markers %% left in content/ (${markers.length}). Resolve the comment, then delete it:`);
  for (const m of markers) console.error(`  ${m}`);
  process.exit(1);
}
console.log('\nNo %% review markers in content/.');
