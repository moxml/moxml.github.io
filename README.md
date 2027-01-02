# moxml — https://www.moxml.org

Public site for [moxml](https://github.com/moxml) — the serializer engine for
XML, JSON, TOML and YAML: one Rust engine with runtimes for Ruby, Python,
TypeScript and C.

[![CI](https://github.com/moxml/moxml.github.io/actions/workflows/ci.yml/badge.svg)](https://github.com/moxml/moxml.github.io/actions/workflows/ci.yml)
[![Deploy](https://github.com/moxml/moxml.github.io/actions/workflows/deploy.yml/badge.svg)](https://github.com/moxml/moxml.github.io/actions/workflows/deploy.yml)

## Stack

- [Astro 7](https://astro.build) — site framework, islands
- [Vite 8](https://vite.dev) — bundled by Astro
- [Tailwind 4](https://tailwindcss.com) via `@tailwindcss/vite` (CSS-first, no JS config)
- [Vue 3](https://vuejs.org) via `@astrojs/vue` — interactive islands only (CodeTabs)
- TypeScript strict, Vitest for tests

## Development

```sh
npm install              # install deps
npm run dev              # dev server at http://localhost:4321
npm run build            # production build to ./dist (+ news feed)
npm run preview          # serve the built site
npm run check            # astro check (type diagnostics)
npm run check:conformance # Ribose property-site conformance baseline
npm run check:generated  # snapshot digest + generated pages + version-claim staleness
npm run generate:site    # regenerate versions/parity/conformance/horizon data + pages
npm run sync:conformance # refresh data/conformance snapshot from moxml/conformance
npm run lint             # eslint
npm test                 # vitest run
```

See [`CLAUDE.md`](./CLAUDE.md) for architecture and conventions.

## Brand

Canonical assets live in the sibling `~/src/moxml/branding/` directory:
the four-stroke mark, light and dark variants, full logo and icon. The site
keeps in `public/` only what it serves: theme-aware logo variants, favicon
set and the web manifest.

The mark is **four strokes, one M** — one stroke per format (XML magenta,
JSON violet, TOML azure, YAML cyan), with the engine node where they meet.
The **icon** is the everyday mark; the **full** logo appears only where the
mark itself is explained (the about page, the homepage's mark section).

## Generated data and versions

Current version numbers, release state, dependency pins, the corpus pin, the
canon parity matrix, the conformance matrix and the standards horizon are
**generated** from the pinned `moxml/conformance` snapshot in
`data/conformance/` (`data/conformance/pin.json` records the upstream commit and
per-file SHA-256 digests). `src/data/site.ts` re-exports `VERSIONS` from
`src/data/generated/registry.ts`; do not type version numbers into pages or
data files.

```sh
node scripts/sync-conformance-snapshot.mjs --ref <moxml/conformance commit>
npm run generate:site
npm run check:generated
```

Generated outputs: `src/data/generated/{registry,parity,conformance-matrix,horizon}.ts`
and `src/pages/docs/{versions,standards-horizon}.astro`,
`src/pages/docs/canon/parity.astro`, `src/pages/docs/conformance/matrix.astro`.
Do not edit them by hand. Historical version mentions in hand-written prose
are registered with a reason in `data/version-claims.json`;
`scripts/check-site-versions.mjs` fails on stale claims and on obsolete
register entries. The full procedure is in
[`docs/site-data-pipeline.md`](./docs/site-data-pipeline.md).

## Content policy

This site is a **curated guide**; the repositories are canonical. When this
site and a repo disagree, the repo wins. Current versions come from the
`moxml/conformance` registry snapshot — update the snapshot and regenerate
rather than editing version numbers in `src/data/site.ts`. Update
`src/data/site.ts` for links and navigation, and `src/data/ia.ts` /
`src/data/audiences.ts` / docs pages for curated prose.

## License

MIT — same as the project it documents.
