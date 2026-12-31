import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS_NAV, NAV, SITE, VERSIONS } from '../src/data/site';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('site data', () => {
  it('versions are semver', () => {
    expect(VERSIONS.gem).toMatch(/^\d+(\.\d+){2,3}$/);
    expect(VERSIONS.rs).toMatch(/^\d+(\.\d+){2,3}$/);
    expect(VERSIONS.ts).toMatch(/^\d+(\.\d+){2,3}$/);
    expect(VERSIONS.canon).toMatch(/^\d+(\.\d+){2,3}$/);
  });

  it('github links point at the moxml org', () => {
    for (const url of [SITE.githubRuby, SITE.githubRs, SITE.githubTs, SITE.githubPy, SITE.githubCanon, SITE.githubCanonRs, SITE.githubCanonPy, SITE.githubCanonTs]) {
      expect(url).toMatch(/^https:\/\/github\.com\/moxml\//);
    }
  });
});

describe('navigation resolves to pages', () => {
  const pageExists = (href: string) => {
    const rel = href === '/' ? 'index' : href.replace(/^\//, '');
    return [`${rel}.astro`, `${rel}/index.astro`].some((candidate) =>
      existsSync(join(root, 'src/pages', candidate)),
    );
  };

  it('every nav entry has a page', () => {
    for (const item of [...NAV, ...DOCS_NAV]) {
      expect(pageExists(item.href), `${item.href} should have a page`).toBe(true);
    }
  });

  it('every docs entry has a blurb', () => {
    for (const entry of DOCS_NAV) {
      expect(entry.blurb.length).toBeGreaterThan(10);
    }
  });
});

describe('IA refactor pages', () => {
  const pageExists = (href: string) => {
    const rel = href === '/' ? 'index' : href.replace(/^\//, '');
    return [`${rel}.astro`, `${rel}/index.astro`].some((candidate) =>
      existsSync(join(root, 'src/pages', candidate)),
    );
  };

  it('every runtime, use-case and comparison hub has a page', () => {
    for (const href of ['/why', '/trust', '/capabilities', '/runtimes', '/use-cases', '/compare']) {
      expect(pageExists(href), `${href} should have a page`).toBe(true);
    }
    for (const dynamic of [
      'runtimes/[slug].astro',
      'use-cases/[slug].astro',
      'compare/[slug].astro',
    ]) {
      expect(existsSync(join(root, 'src/pages', dynamic)), `${dynamic} should exist`).toBe(true);
    }
  });
});

describe('blog posts', () => {
  const blogDir = join(root, 'src/content/blog');
  const DATE_PREFIX = /^\d{4}-\d{2}-\d{2}-[\w-]+\.(md|mdx)$/;

  it('filenames follow the {date}-{slug}.md(x) pattern', () => {
    for (const file of readdirSync(blogDir)) {
      expect(DATE_PREFIX.test(file), `${file} should match ${'{date}-{slug}.md(x)'}`).toBe(true);
    }
  });
});
