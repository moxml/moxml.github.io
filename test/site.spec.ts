import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS_GROUP_HEADINGS, DOCS_NAV, NAV, SITE, VERSIONS } from '../src/data/site';
import { COMPARISONS, INDUSTRY_CONTEXT, ROADMAP_TRACKS, USE_CASES } from '../src/data/ia';
import { AUDIENCES, CANON_PILLARS, CANON_WAVE2 } from '../src/data/audiences';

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
    for (const href of ['/why', '/trust', '/capabilities', '/runtimes', '/use-cases', '/compare', '/roadmap']) {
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

  it('footer links to the roadmap', () => {
    const footer = readFileSync(join(root, 'src/components/Footer.astro'), 'utf8');
    expect(footer).toContain('href="/roadmap"');
  });

  it('home page links to the roadmap and new use cases', () => {
    const home = readFileSync(join(root, 'src/pages/index.astro'), 'utf8');
    expect(home).toContain('href="/roadmap"');
    expect(home).toContain('USE_CASES.map');
  });

  it('C docs reflect ABI v1 and the libxml2 migration subset', () => {
    const cPage = readFileSync(join(root, 'src/pages/docs/c.astro'), 'utf8');
    expect(cPage).toContain('ABI v1');
    expect(cPage).toContain('libxml2');
    expect(cPage).not.toContain('On the roadmap');
    expect(cPage).not.toContain('No header or package is published yet');
  });

  it('capability docs include Ruby Schematron and link the generated matrix', () => {
    const caps = readFileSync(join(root, 'src/pages/docs/capabilities.astro'), 'utf8');
    expect(caps).toContain('Moxml::Schematron::Schema');
    expect(caps).toContain('capability-matrix.json');
    expect(caps).toContain('16 documented gaps');
  });
});

describe('2027 roadmap data', () => {
  it('covers every tracked issue with valid status and unique ids', () => {
    const expected = [
      'moxml-ruby/issues/968',
      'moxml-ruby/issues/961',
      'moxml-ruby/issues/962',
      'moxml-testsuite/issues/20',
      'moxml-ruby/issues/963',
      'moxml-ruby/issues/969',
      'moxml-rs/issues/87',
      'moxml-ruby/issues/970',
      'moxml-c/issues/1',
      'moxml-ruby/issues/964',
      'moxml-ruby/issues/965',
      'moxml-ruby/issues/966',
      'moxml-rs/issues/88',
      'moxml-ruby/issues/967',
      'moxml.github.io/issues/56',
    ];
    const hrefs = ROADMAP_TRACKS.map((track) => track.issue.href);
    for (const suffix of expected) {
      expect(hrefs.some((href) => href.endsWith(suffix)), `roadmap should link ${suffix}`).toBe(true);
    }
    expect(new Set(ROADMAP_TRACKS.map((track) => track.id)).size).toBe(ROADMAP_TRACKS.length);
    for (const track of ROADMAP_TRACKS) {
      expect(['Shipped', 'In progress', 'Planned']).toContain(track.status);
      expect(track.title.length).toBeGreaterThan(8);
      expect(track.baseline.length).toBeGreaterThan(15);
      expect(track.issue.href).toMatch(/^https:\/\/github\.com\/moxml\//);
    }
  });

  it('sources the 2027 industry context with dates and links', () => {
    const sources = INDUSTRY_CONTEXT.flatMap((item) => item.sources.map((source) => source.href));
    for (const href of [
      'https://github.com/web-platform-tests/wpt/tree/master/html/syntax/parsing',
      'https://developer.chrome.com/docs/web-platform/deprecating-xslt',
      'https://datatracker.ietf.org/doc/draft-eastlake-rfc9231bis-xmlsec-uris/',
      'https://www.ferd-net.de/fileadmin/user_upload/FeRD/Downloads/ZUGFeRD_2.6/ZUGFeRD_2-6_Factur-X_1-10_Press_Release_EN.pdf',
      'https://www.vatcalc.com/germany/france-german-e-invoicing-standard-update/',
    ]) {
      expect(sources).toContain(href);
    }
    for (const item of INDUSTRY_CONTEXT) {
      expect(item.date.length).toBeGreaterThan(3);
      expect(item.body.length).toBeGreaterThan(30);
      expect(item.sources.length).toBeGreaterThan(0);
    }
  });

  it('describes the merged AI/agent and financial-documents capabilities with honest release state', () => {
    const ai = USE_CASES.find((useCase) => useCase.slug === 'ai-agent-pipelines');
    const finance = USE_CASES.find((useCase) => useCase.slug === 'financial-documents');
    expect(ai).toBeDefined();
    expect(finance).toBeDefined();

    const aiText = [...ai!.approach, ai!.problem].join(' ');
    expect(aiText).toMatch(/MCP server/);
    expect(aiText).toMatch(/moxml-rs#88/);
    expect(aiText).toMatch(/Ships in moxml-rs 0\.1\.28/);
    expect(aiText).toMatch(/crates\.io and GitHub release/);
    expect(ai!.proof.some((item) => item.href === `${SITE.githubRs}/issues/88`)).toBe(true);

    const financeText = [...finance!.approach, finance!.problem].join(' ');
    expect(financeText).toMatch(/EN 16931/);
    expect(financeText).toMatch(/Factur-X 1\.10/);
    expect(financeText).toMatch(/native ISO Schematron/i);
    expect(financeText).toMatch(/moxml-ruby 0\.6\.97/);
    expect(financeText).toMatch(/moxml-ruby#966/);
    expect(finance!.proof.some((item) => item.href === `${SITE.githubRuby}/issues/966`)).toBe(true);

    for (const useCase of USE_CASES) {
      for (const related of useCase.related) {
        expect(
          USE_CASES.some((candidate) => candidate.slug === related),
          `${useCase.slug} related slug ${related} should exist`,
        ).toBe(true);
      }
      for (const proof of useCase.proof) {
        expect(
          proof.href.startsWith('/') || proof.href.startsWith('https://'),
          `${useCase.slug} proof href ${proof.href} should be internal or https`,
        ).toBe(true);
      }
    }
  });
});

describe('docs groups and canon pages', () => {
  const pageExists = (href: string) => {
    const rel = href === '/' ? 'index' : href.replace(/^\//, '');
    return [`${rel}.astro`, `${rel}/index.astro`].some((candidate) =>
      existsSync(join(root, 'src/pages', candidate)),
    );
  };

  it('canon versions are semver', () => {
    expect(VERSIONS.canonRs).toMatch(/^\d+(\.\d+){2,3}$/);
    expect(VERSIONS.canonPy).toMatch(/^\d+(\.\d+){2,3}$/);
  });

  it('every docs entry declares a known product group', () => {
    for (const entry of DOCS_NAV) {
      expect(['moxml', 'canon'], `${entry.href} should have a group`).toContain(entry.group);
      expect(DOCS_GROUP_HEADINGS[entry.group].length).toBeGreaterThan(10);
    }
    expect(DOCS_NAV.some((entry) => entry.group === 'moxml')).toBe(true);
    expect(DOCS_NAV.some((entry) => entry.group === 'canon')).toBe(true);
  });

  it('the canon guide and its subpages are in the docs nav', () => {
    for (const href of [
      '/docs/canon',
      '/docs/canon/canonical-forms',
      '/docs/canon/compare-and-diff',
      '/docs/canon/patch-and-merge',
      '/docs/canon/digests-and-streaming',
      '/docs/canon/signing-and-verification',
      '/docs/canon/runtimes',
    ]) {
      const entry = DOCS_NAV.find((item) => item.href === href);
      expect(entry, `${href} should be in DOCS_NAV`).toBeDefined();
      expect(entry?.group).toBe('canon');
      expect(pageExists(href), `${href} should have a page`).toBe(true);
    }
  });

  it('use-case entries link into the canon docs', () => {
    const hrefs = USE_CASES.flatMap((useCase) => useCase.proof.map((item) => item.href));
    for (const href of [
      '/docs/canon/canonical-forms',
      '/docs/canon/compare-and-diff',
      '/docs/canon/patch-and-merge',
      '/docs/canon/digests-and-streaming',
      '/docs/canon/signing-and-verification',
      '/docs/canon/runtimes',
    ]) {
      expect(hrefs, `use cases should link ${href}`).toContain(href);
    }
  });
});

describe('audience and canon IA', () => {
  it('audience pages exist and every linked use case resolves', () => {
    expect(existsSync(join(root, 'src/pages/audiences/index.astro'))).toBe(true);
    expect(existsSync(join(root, 'src/pages/audiences/[slug].astro'))).toBe(true);
    expect(existsSync(join(root, 'src/pages/canon.astro'))).toBe(true);
    expect(new Set(AUDIENCES.map((a) => a.slug)).size).toBe(AUDIENCES.length);
    for (const audience of AUDIENCES) {
      expect(audience.canonFits.length).toBeGreaterThan(2);
      for (const slug of audience.useCases) {
        expect(USE_CASES.some((item) => item.slug === slug), `${audience.slug} -> ${slug}`).toBe(true);
      }
    }
  });

  it('use-case related slugs resolve and the field comparison is canon-scoped', () => {
    for (const useCase of USE_CASES) {
      for (const slug of useCase.related) {
        expect(USE_CASES.some((item) => item.slug === slug), `${useCase.slug} related ${slug}`).toBe(true);
      }
    }
    const field = COMPARISONS.find((comparison) => comparison.slug === 'field');
    expect(field).toBeDefined();
    expect(field?.product).toBe('canon');
  });

  it('canon page data lists pillars and wave-2 issue tracks', () => {
    expect(CANON_PILLARS.length).toBe(4);
    expect(CANON_WAVE2.length).toBeGreaterThanOrEqual(8);
    for (const track of CANON_WAVE2) {
      expect(track.href).toMatch(/^https:\/\/github\.com\/moxml\//);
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
