// @ts-check
import { defineConfig } from 'astro/config';
import vue from '@astrojs/vue';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { ARCHIVED_POST_REDIRECTS } from './src/data/news-redirects';

const NODE_ONLY_ENGINE_PACKAGES = ['leptris', 'yeptris', 'teptris'];

/**
 * @moxml/moxml re-exports engine-family helpers (parseJson, parseYaml,
 * parseToml) whose bindings live in Node-only packages. Its dist/engines.js
 * imports them dynamically only inside `if (runningInNode)`, but Vite still
 * follows those imports for the client build and would emit their Emscripten
 * wrappers and wasm payloads. Resolve them to an empty module in the client
 * environment so the playground ships only the XML model and its wasm.
 *
 * @returns {import('vite').Plugin}
 */
function moxmlNodeOnlyEngineStubs() {
  const prefix = '\0moxml-node-engine:';
  return {
    name: 'moxml-node-only-engine-stubs',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!NODE_ONLY_ENGINE_PACKAGES.includes(source)) return null;
      const environment = this.environment?.name;
      if (environment && environment !== 'client') return null;
      const from = importer?.replace(/\\/g, '/') ?? '';
      if (!from.includes('@moxml/moxml/dist/engines.js')) return null;
      return prefix + source;
    },
    load(id) {
      if (id.startsWith(prefix)) return 'export default {};';
      return null;
    },
  };
}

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
    plugins: [tailwindcss(), moxmlNodeOnlyEngineStubs()],
    // @moxml/moxml and @moxml/canon locate their bundled .wasm files with
    // `new URL("./…wasm", import.meta.url)`. Keep both packages out of
    // dependency pre-bundling so Vite rewrites those URLs to emitted
    // assets, and register .wasm as an asset so the build copies them.
    optimizeDeps: {
      exclude: ['@moxml/moxml', '@moxml/canon'],
    },
    assetsInclude: ['**/*.wasm'],
  },
  markdown: {
    shikiConfig: {
      theme: 'github-dark',
      wrap: true,
    },
  },
});
