// Astro configuration. Copy lives in content/, tokens and figures in design/; see README.md.
import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkStripReview from './src/lib/remark-strip-review.mjs';
import rehypeSite from './src/lib/rehype-site.mjs';

export default defineConfig({
  // The repository is ClinicalDataScience/ClinicalDataScience.github.io, so the site lives at the root.
  site: 'https://clinicaldatascience.github.io',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  markdown: {
    processor: unified({ remarkPlugins: [remarkStripReview], rehypePlugins: [rehypeSite] }),
  },
  // Figure scripts and fonts are served as files, never inlined as data: URLs.
  vite: { build: { assetsInlineLimit: 0 } },
  devToolbar: { enabled: false },
});
