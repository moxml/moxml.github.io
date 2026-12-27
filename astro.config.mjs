// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { ARCHIVED_POST_REDIRECTS } from './src/data/news-redirects';

export default defineConfig({
  // Collapse whitespace to a single space (pre-7 behavior) instead of
  // JSX-style removal, which glued text to adjacent inline elements.
  compressHTML: true,
  site: 'https://www.moxml.org',
  integrations: [vue(), sitemap()],
  // Posts folded into digests keep their URLs: each archived post redirects to
  // the digest section that now carries its content.
  redirects: { ...ARCHIVED_POST_REDIRECTS },
  vite: {
    plugins: [tailwindcss()],
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
