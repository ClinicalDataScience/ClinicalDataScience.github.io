// Astro configuration. Copy lives in content/, tokens and figures in design/; see README.md.
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import sitemap from '@astrojs/sitemap';
import remarkStripReview from './src/lib/remark-strip-review.mjs';
import rehypeSite from './src/lib/rehype-site.mjs';

export default defineConfig({
  // The repository is ClinicalDataScience/ClinicalDataScience.github.io, so the site lives at the root.
  site: 'https://clinicaldatascience.github.io',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // Writes sitemap-index.xml for search engines (referenced in public/robots.txt); the 404 page stays out.
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  markdown: {
    processor: unified({ remarkPlugins: [remarkStripReview], rehypePlugins: [rehypeSite] }),
  },
  // Figure scripts and fonts are served as files, never inlined as data: URLs.
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
