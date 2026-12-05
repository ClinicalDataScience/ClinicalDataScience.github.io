// BibTeX reading shared by the site build (src/lib/bib.ts) and scripts/update-publications.mjs.
// Small on purpose: braces, quotes, bare values, and the LaTeX accents reference managers export.
const ACCENT = { '"': '̈', "'": '́', '`': '̀', '^': '̂', '~': '̃', '=': '̄', '.': '̇', u: '̆', v: '̌', H: '̋', c: '̧', k: '̨' };
const SYMBOL = { ss: 'ß', l: 'ł', L: 'Ł', o: 'ø', O: 'Ø', ae: 'æ', AE: 'Æ', aa: 'å', AA: 'Å', i: 'ı', '&': '&', '%': '%', _: '_' };

/** LaTeX to plain Unicode text, for the accents and braces found in reference managers' exports. */
export function delatex(s) {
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

function readValue(s, i) {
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

export function parseBib(text) {
  const out = [];
  const head = /@(\w+)\s*\{\s*([^,\s]+)\s*,/g;
  let m;
  while ((m = head.exec(text))) {
    const e = { _type: m[1].toLowerCase(), _key: m[2] };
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
