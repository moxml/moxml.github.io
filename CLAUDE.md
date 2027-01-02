# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working in
this repository.

## What this repo is

Source for [www.moxml.org](https://www.moxml.org) — the public site for
**moxml**, the serializer engine for XML, JSON, TOML and YAML: one Rust
engine with runtimes for Ruby (magnus), Python (pyo3), TypeScript
(WebAssembly) and C.

This repo contains **only the website**. The product lives in:

- Ruby gem: `github.com/moxml/moxml-ruby`
- Rust runtime: `github.com/moxml/moxml-rs`
- TypeScript runtime: `github.com/moxml/moxml-ts` (`moxml`)
- Conformance suite: `github.com/moxml/moxml-testsuite`

The site is a **curated view** of those repos' documentation. The repos are
canonical: every docs page links back to the source, and content facts
(numbers, API names, versions) must match the repos' READMEs and CHANGELOGs.

## Tech stack (do not silently change)

- **Astro 7** — site framework, islands
- **Vite 8** — bundled by Astro
- **Tailwind 4** via `@tailwindcss/vite` — CSS-first config
- **Vue 3** via `@astrojs/vue` — interactive islands only (`CodeTabs.vue`, `Playground.vue`, `CanonPlayground.vue`)
- **TypeScript** strict
- **Vitest** — data-integrity tests (nav ↔ pages, versions, links)

## Commands

```bash
npm install               # install deps
npm run dev               # dev server at http://localhost:4321
npm run build             # production build to ./dist + NewsML feed
npm run preview           # serve the built site
npm run check             # astro check
npm run check:conformance # Ribose property-site conformance baseline
npm run check:generated   # snapshot digest + generated files + version-claim staleness
npm run generate:site     # regenerate manifest-backed data and pages
npm run sync:conformance  # refresh data/conformance snapshot (--ref <commit>)
npm run lint              # eslint
npm test                  # vitest run
```

## Architecture

### Data is the source of truth for site chrome

`src/data/site.ts` holds repo URLs (`SITE`), the top nav (`NAV`), and the
docs nav (`DOCS_NAV`). Versions (`VERSIONS`) are re-exported from
`src/data/generated/registry.ts`, generated from the pinned
`moxml/conformance` snapshot in `data/conformance/` (see
`docs/site-data-pipeline.md`); never hardcode versions or nav links in pages.
The generated pages (`/docs/versions`, `/docs/canon/parity`,
`/docs/conformance/matrix`, `/docs/standards-horizon`) and
`src/data/generated/*` are produced by `scripts/generate-site.mjs` — do not
edit them by hand; `npm run check:generated` fails on stale output and on
unregistered hand-typed version claims. `test/site.spec.ts` verifies every
nav entry resolves to a page in `src/pages/` — keep that green when adding
pages.

### Brand tokens live in `src/styles/brand.css`

Tailwind 4 `@theme` defines the four-stroke palette as CSS variables
(`--color-rose`, `--color-periwinkle`, `--color-sage`, `--color-amber`,
`--color-paper`, `--color-ink`, `--color-night`, …). `-deep` variants carry
text; signals carry surfaces and accents. Dark mode swaps the same variables
under `prefers-color-scheme: dark` and `[data-theme='dark']`. Fonts are
self-hosted via Fontsource (Bricolage Grotesque + IBM Plex Sans/Mono).

The mark: **four strokes, one M** — XML (magenta), JSON (violet), TOML
(azure), YAML (cyan). Rules and canonical assets:
`~/src/moxml/branding/` (never delete; `README.adoc` there explains the mark).

`src/components/Logo.astro` is the **only** place that decides which variant
renders. Use `<Logo size={N} variant="icon|full" />`; never hardcode
`<img src="/logo-...">`. `full` is the horizontal 440×96 logo; `icon` is the
square tile.

### Theme system

Light is the default. Dark mode is opted into via either
`prefers-color-scheme: dark` or `[data-theme="dark"]`.
`src/components/ThemeToggle.astro` persists the choice in
`localStorage['moxml-theme']`; `BaseLayout.astro` has a pre-paint inline
script that applies the stored theme before first paint and swaps
theme-aware favicons.

### Pages

- `/` — landing: hero, stats, the mark, features, formats, runtimes, code tabs, install, CTA
- `/about` — the mark story, the name, the promises, usage rules
- `/docs` — hub; `/docs/{getting-started,formats,architecture,ruby,typescript,python,c,conformance}`
- `/blog` — Astro content collection in `src/content/blog/`; filenames
  `{YYYY-MM-DD}-{slug}.md(x)`
- `/changelog` — headlines per runtime, canonical links
- `/privacy/`, `/terms/` — Ribose legal pages (required by conformance)
- `/404`
- `/news-data/newsml.xml` — emitted at build time from the blog (NewsML-G2
  spoke feed); `spoke.yaml` configures the spoke

### Ribose property-site conformance

`scripts/site-conformance-check.mjs` (Node built-ins only) is the
machine-checked baseline for Ribose property sites: required routes
(`/`, `/privacy/`, `/terms/`, `/404.html`, sitemap, robots, the NewsML
feed), the home-page network chrome (Ribose attribution, copyright,
ribose.com link, GitHub link, theme toggle, mobile nav, content license),
and internal-link integrity. CI runs it after `npm run build`.

### Deploy

GitHub Pages via Actions (`.github/workflows/deploy.yml`): build on push to
`main`, deploy `dist/` with `actions/deploy-pages`. The Pages source must be
set to **GitHub Actions** in repo settings. `public/CNAME` carries
`www.moxml.org`.
