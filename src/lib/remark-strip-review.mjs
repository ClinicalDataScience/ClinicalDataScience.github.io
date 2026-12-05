// Removes internal remarks from Markdown before it is rendered:
//   HTML comments  <!-- verify ... -->, <!-- TODO ... -->, any other <!-- ... -->
//   Obsidian comments  %% MI: ... %%
// If a marker survives (for example a %% comment that spans paragraphs), the build fails,
// so an internal remark can never reach the published HTML.
const COMMENT = /<!--[\s\S]*?-->/g;
const OBSIDIAN = /%%[\s\S]*?%%/g;

export default function remarkStripReview() {
  return (tree, file) => {
    const where = file.path || file.history?.[0] || 'a Markdown file';
    walk(tree, (node, index, parent) => {
      if (node.type === 'html') {
        const rest = node.value.replace(COMMENT, '').trim();
        if (rest.includes('<!--')) throw new Error(`Unclosed HTML comment in ${where}`);
        if (!rest) { parent.children.splice(index, 1); return index; }
        node.value = rest;
      }
      if (typeof node.value === 'string' && node.value.includes('%%')) {
        node.value = node.value.replace(OBSIDIAN, '');
        if (node.value.includes('%%')) {
          throw new Error(`Review marker %% left in ${where}. Resolve or remove the %% ... %% comment.`);
        }
      }
    });
  };
}

function walk(node, fn) {
  if (!node.children) return;
  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    const next = fn(child, i, node);
    if (typeof next === 'number') { i = next - 1; continue; }
    walk(child, fn);
  }
}
