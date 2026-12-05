# Content

Everything a visitor reads lives here, one file per item. Design (tokens, layout, figures) lives in `../design/` and never contains copy.
The Astro build will load these folders as content collections. Until then `index.html` and `join.html` are mockups whose copy is pasted from here: when they disagree, this folder wins.

Voice: plain scientific English, declarative, no hype, no em-dashes.

| Folder | One file per | Required frontmatter |
|---|---|---|
| `site.yml` | (single file) | name, unit, hero, lead, links |
| `research/` | research line (three: 01 to 03) | order, label, title, summary, projects (file names in `projects/`), key_paper (or `null`), figure (or `null`). Body: one short paragraph. |
| `projects/` | project | title, subtitle, featured, research_line, order, status, people (file names in `team/`), figure (or `null`). Optional: since, partners, funding, links, key_papers. Body: the first paragraph is the teaser (used in feature boxes and lists); `##` sections follow on the project page. |
| `news/` | news item | date (YYYY-MM), link (optional) |
| `team/` | person | name, role, order, status (current / alumni), photo (`null` until the shoot) |
| `join/` | open topic | type, title, status (open / closed), pdf (optional) |
| `publications.bib` | paper | BibTeX; add `featured = {true}` and `line = {01..03}` |

`figure` names a figure in `design/figures/` (for example `timelines`). Content picks a figure; it never draws one.

HTML comments starting with `verify` or `TODO` mark facts that someone must confirm before launch. Find them with `grep -rn -E "verify|TODO" content/`.
