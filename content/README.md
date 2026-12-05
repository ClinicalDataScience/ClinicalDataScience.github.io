# Content

Everything a visitor reads lives here, one file per item. Design (tokens, layout, figures) lives in `../design/` and never contains copy.
The Astro build loads these folders as content collections (`src/content.config.ts`); a file that does not match the fields below fails the build with a message naming the file and the field. How to make common changes: see `../README.md`.

Voice: plain scientific English, declarative, no hype, no em-dashes.

| Folder | One file per | Required frontmatter |
|---|---|---|
| `site.yml` | (single file) | name, unit, kicker, hero, lead, hero_figure, links (github, scholar, contact), join (kicker, title, lead, apply_note, other_ways) |
| `research/` | research line (three: 01 to 03) | order, label, title, summary, projects (file names in `projects/`), key_paper (a BibTeX key, or plain text, or `null`), figure (or `null`). Body: one short paragraph. |
| `projects/` | project | title, subtitle, featured, research_line, order, status, people (file names in `team/`), figure (or `null`). Optional: since, partners, funding, links, key_papers. Body: the first paragraph is the teaser (used in feature boxes and lists); `##` sections follow on the project page. |
| `news/` | news item | date (YYYY-MM), link (optional) |
| `team/` | person | name, role, order, status (current / alumni), photo (`null` until the shoot). Optional: email (the group leader's receives thesis applications), funding, hidden (`true` leaves the person out everywhere), links (orcid, scholar, website, github, linkedin). Text below the frontmatter makes a personal page at `/team/<file name>`, in `##` sections. |
| `collaborators/` | collaborator (person or team) | name, order. Optional: affiliation, url |
| `calls/` | external PhD call | title, organisation, status (open / upcoming / closed), url. Open calls: deadline (YYYY-MM-DD), optional deadline_note. Body: one or two sentences. Hidden after the deadline. |
| `join/` | open topic | type, title, status (open / closed). Optional: project, tags, pdf (`/files/<name>.pdf`, file in `../public/files/`), apply (`'mailto (group leader), subject "..."'`, in quotes). Body: `##` sections. |
| `publications.bib` | paper | BibTeX; add `featured = {true}` and `line = {01..03}` |

`figure` (and `hero_figure` in `site.yml`) names a figure registered in `design/figures/` by its `CDS.figures` name: `evidence`, `timelines`, `embeddings`, `cases`, `modelToData`, `sources`. Content picks a figure; it never draws one.

HTML comments starting with `verify` or `TODO` mark facts that someone must confirm before launch. Find them with `npm run check:content` or `grep -rn -E "verify|TODO" content/`. All HTML comments and `%% ... %%` review notes are removed from the published pages; a `%%` left in any file fails the checks.
