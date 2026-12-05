# Clinical Data Science website

The website of the Clinical Data Science group, Department of Radiology, LMU University Hospital Munich. It is built with [Astro](https://astro.build) from plain Markdown files and published with GitHub Pages at https://clinicaldatascience.github.io.

Most changes mean editing one Markdown file. You do not need to touch any code.

## Where things are

| Folder | What it holds | Who changes it |
|---|---|---|
| `content/` | All text on the site, one file per person, project, news item and open topic. `site.yml` holds the home page text and the Join page intro. `publications.bib` holds all papers. | Everyone. Each person owns their own profile file. |
| `design/` | Colours and type (`site.css`), the animated figures (`figures/`), and `gallery.html`, the working page for figures. | The graphics work. |
| `src/` | Layout and components: how content is arranged on a page. | Rarely. |
| `public/files/` | Downloads, such as thesis proposals as PDF. | Whoever posts the file. |

`content/README.md` lists the fields of every content file.

## How to change something

Every recipe ends the same way: open a pull request (see "Review and deployment" below).

**Update your profile.** Edit `content/team/<your-last-name>.md`. Fields: `name`, `role`, `order` (position on the team page), `status` (`current` or `alumni`), `photo` (leave `null` until photos exist), optional `email`.

**Add a person.** Copy an existing file in `content/team/`, name it after the last name in lower case (`mueller.md`), and fill in the fields. Before a photo goes online, the person must have given written consent.

**Your personal page (optional).** Write text below the frontmatter of your file and you get a page at `/team/<file name>`, linked from the team page and your projects. Start with one or two sentences, then `##` sections such as `## CV`, `## Roles`, `## Fellowships`, `## Awards`, each a short list. Add contact links to the frontmatter: `links:` with `orcid`, `scholar`, `website`, `github` or `linkedin`. `content/team/ingrisch.md` is an example. Without text below the frontmatter there is no page.

**Leave a person out for now.** Set `hidden: true`. The file stays; the person disappears from every page, including project pages, until you set it back to `false`.

**Funding.** `funding: relAI` adds "Funded by relAI" under the role.

**Add a collaborator.** One file per person or team in `content/collaborators/`: `name`, optional `affiliation` and `url`, `order`. They appear under Collaborators on the team page.

**Move a person to alumni.** In their file, set `status: alumni`. They move from the current team to the alumni list.

**Add a news item.** Create `content/news/YYYY-MM-short-name.md`:

```markdown
---
date: 2026-12
link: /join#msc-ct-report-embeddings
---
One or two sentences. The link is optional.
```

The home page shows the five most recent items.

**Add a publication.** The list covers papers from 2016 onward. Export the entry as BibTeX from your reference manager and paste it into `content/publications.bib`. Remove the `file` field (it holds a path on your computer; the checks fail while one is left) and the `abstract`. When a preprint is published, replace its entry with the journal version. To show a paper under "Selected publications" on the home page, add `featured = {true}`. To tie it to a research line, add `line = {01}`, `{02}` or `{03}`. To list it as a key paper of a research line, put its BibTeX key in the line's `key_paper` field in `content/research/`; for a project, add the key to `key_papers` in the project file.

**New publications are found automatically.** `npm run publications` lists papers and preprints of Michael Ingrisch since 2016 (from OpenAlex and arXiv) that are not yet in the bib, and preprints whose journal version has appeared. `npm run publications -- --write` adds them with full metadata from doi.org; an upgraded preprint keeps its BibTeX key, `featured` and `line`. Congress abstracts, datasets and software are left out. A DOI that should never be added goes into `content/publications-ignore.txt` with a reason, for example a preprint whose journal version is already in the bib under another title. Michael's workspace runs this every Monday and commits the result locally for review.

**Add or edit a project.** One file per project in `content/projects/`. The first paragraph is the teaser shown on the home page and in lists; each `##` heading starts a section of the project page. Link to another project with its file name, `[smartCCC](smartccc)`. Fields: `title`, `subtitle`, `featured` (one project is featured on the home page), `research_line` (1 to 3), `order`, `status`, `people` (file names in `content/team/`), `figure` (see below), optional `since`, `partners`, `funding`, `links`, `key_papers`. Add the project's file name to the `projects` list of its research line in `content/research/`.

**Post a thesis topic.** Create a file in `content/join/` and set `status: open`. Put the proposal PDF in `public/files/` and link it as `pdf: /files/<name>.pdf`. The `apply` field sets the subject of the application email. To close a topic, set `status: closed`; it disappears from the site and the file stays as a record.

**List a PhD call.** One file per call in `content/calls/`: `title`, `organisation`, `status` (`open`, `upcoming` or `closed`), `url`, and for open calls `deadline` (YYYY-MM-DD) with an optional `deadline_note` such as `09:00 CET`. The text below the frontmatter is one or two sentences. Calls appear on the Join page; an open call disappears by itself after its deadline, because the site is rebuilt every night. When an upcoming call opens, set `status: open` and add the deadline and the link to the call.

**Figures.** A content file names a figure; it never draws one. Use one of the names in `src/lib/figure-names.mjs` (`timelines`, `evidence`, `embeddings`, `cases`, `modelToData`, `sources`) or `null`. New figures are developed in `design/figures/` and shown in `design/gallery.html`; one ships to the site once it is approved and added to `src/lib/figure-names.mjs` and `src/lib/figures.ts`.

## How we review copy

Drafts are read in Obsidian, straight from `content/`.

- Change wording directly in the file.
- Leave a request for someone else inline as `%% MI: shorter, please %%`. These notes never reach the site: the build removes them, and the checks fail while any `%%` is left, so resolve each one and delete it before merging.
- A fact that still needs confirmation is marked with an HTML comment starting with `verify` or `TODO`, for example `<!-- verify with Katharina: ... -->`. Comments are removed from the published pages. Every check run lists the open ones; locally, run `npm run check:content` or `grep -rn -E "verify|TODO" content/`.
- Claims about smartCCC come from the smartCCC claims bank. smartCCC runs at LMU; the TUM rollout is planned. Never write that it runs at both sites.

## Run it on your computer

You need Node.js 24 or newer and git.

```bash
git clone https://github.com/ClinicalDataScience/ClinicalDataScience.github.io.git
cd ClinicalDataScience.github.io
npm install
npm run dev          # preview at http://localhost:4321, updates as you edit
npm run check        # content checks, then the full build and the checks on the built pages
npm run build        # the site goes to dist/
```

If you work inside the LRZ Sync+Share folder, `node_modules/`, `dist/`, `.astro/` and `.git/` are excluded from syncing; clone the repository on each computer instead of syncing it.

## Review and deployment

- **Pull request.** Make your change on a branch and open a pull request. The **Check** workflow runs the content checks and the build. It deploys nothing. Michael reviews and merges.
- **Push to `main`.** The **Deploy** workflow builds the site and publishes it to GitHub Pages. The new version is online one to two minutes later. Deploy also runs every night, so calls past their deadline drop off.
- **A failed run.** Open the Actions tab of the repository and click the red run. The step that failed shows the reason. The usual causes are a `%%` note left in `content/`, a frontmatter field with the wrong format (the message names the file and the field), or a link to a page that does not exist.
- **Roll back.** Revert the commit on `main` (`git revert <commit>` and push, or "Revert" on the merged pull request). The Deploy workflow publishes the previous state. You can also rerun an older successful Deploy run from the Actions tab.

## Rules

- **Voice.** Plain scientific English. Short declarative sentences. No hype words, no em-dashes. State scope and limits.
- **Privacy.** Fonts are served from this site; nothing loads from Google or other third parties. No analytics, no cookies, no embedded videos, maps or social media widgets. Adding any of these needs a change to the privacy notice first.
- **Photos.** Only with the person's written consent. When someone leaves, ask whether their photo stays on the alumni list.
- **Internal remarks** stay in `%% %%` notes or `<!-- -->` comments. Never write them as plain text.

## Launch checklist

The site goes live when Michael switches on GitHub Pages. Before that:

- [ ] Impressum and Datenschutzerklärung: replace the placeholders on `/impressum` and `/datenschutz` with the text cleared by LMU Klinikum communications (`src/pages/impressum.astro`, `src/pages/datenschutz.astro`).
- [ ] Resolve every open `verify` and `TODO` comment (listed by `npm run check:content`), including the smartCCC figures ("more than 60,000 patients", "about 6,500 lung cancer patients").
- [ ] Mark further featured publications in `content/publications.bib` (autoPET III is featured).

Not a launch blocker: key papers for research lines 01 and 03 are expected in Q1 2027. Until then their cards show no key paper.
- [ ] Add the Google Scholar link and a contact address to `content/site.yml`, or leave them out.
- [ ] Archive the previous Jekyll site of this repository (tag or branch) before the first push.
