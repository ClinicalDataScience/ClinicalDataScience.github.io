// Two small rewrites of rendered Markdown.
// 1. Links between project pages are written as bare slugs, [smartCCC](smartccc).
//    They become /projects/smartccc so they resolve on every page.
// 2. Each ## heading and what follows it is wrapped in <section class="md-sec"> with the body in
//    <div class="md-body">. Pages lay these out as a two-column list (Join) or as plain sections.
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export default function rehypeSite() {
  return (tree) => {
    visit(tree, (node) => {
      if (node.type === 'element' && node.tagName === 'a') {
        const href = node.properties?.href;
        if (typeof href === 'string' && SLUG.test(href)) node.properties.href = `/projects/${href}`;
      }
    });
    tree.children = sections(tree.children);
  };
}

function visit(node, fn) {
  fn(node);
  (node.children || []).forEach((c) => visit(c, fn));
}

function el(tagName, className, children) {
  return { type: 'element', tagName, properties: { className: [className] }, children };
}

function sections(children) {
  const out = [];
  let cur = null;
  for (const node of children) {
    if (node.type === 'element' && node.tagName === 'h2') {
      cur = el('div', 'md-body', []);
      out.push(el('section', 'md-sec', [node, cur]));
    } else if (cur) cur.children.push(node);
    else out.push(node);
  }
  return out;
}
