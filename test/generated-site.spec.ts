import { describe, expect, it } from 'vitest';
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DOCS_NAV, VERSIONS } from '../src/data/site';
import {
  CONFORMANCE_PIN,
  CORPUS_PIN,
  REGISTRY_PACKAGES,
  REGISTRY_PINS,
} from '../src/data/generated/registry';
import {
  PARITY_GAPS,
  PARITY_OPERATIONS,
  PARITY_OPTIONS,
  PARITY_RUNTIMES,
  PARITY_SUMMARY,
} from '../src/data/generated/parity';
import { CONFORMANCE_MATRIX } from '../src/data/generated/conformance-matrix';
import { HORIZON } from '../src/data/generated/horizon';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const snapshot = (rel: string) =>
  JSON.parse(readFileSync(join(root, 'data/conformance', rel), 'utf8'));

describe('generated site data (moxml/moxml.github.io#78)', () => {
  it('the pinned snapshot passes digest and generated-output staleness checks', () => {
    const check = spawnSync(process.execPath, ['scripts/generate-site.mjs', '--check'], {
      cwd: root,
      encoding: 'utf8',
    });
    expect(check.status, check.stderr).toBe(0);
    expect(check.stdout).toContain('up to date');
  });

  it('passes the hand-typed version staleness check', () => {
    const check = spawnSync(process.execPath, ['scripts/check-site-versions.mjs'], {
      cwd: root,
      encoding: 'utf8',
    });
    expect(check.status, check.stderr).toBe(0);
    expect(check.stdout).toContain('passed');
  });

  it('the pin manifest records one upstream commit and every snapshot digest', () => {
    expect(CONFORMANCE_PIN.repo).toBe('moxml/conformance');
    expect(CONFORMANCE_PIN.ref).toMatch(/^[0-9a-f]{40}$/);
    expect(CONFORMANCE_PIN.refShort).toBe(CONFORMANCE_PIN.ref.slice(0, 7));
    expect(CONFORMANCE_PIN.registryUpdated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const required = [
      'corpus.json',
      'dist/parity-matrix.json',
      'dist/pins.json',
      'registry/standards-horizon.coverage.json',
      'registry/standards-horizon.json',
      'registry/versions.json',
    ];
    const pinFiles = CONFORMANCE_PIN.files as Record<string, string>;
    for (const rel of required) {
      expect(pinFiles[rel], `${rel} pinned`).toMatch(/^[0-9a-f]{64}$/);
      expect(existsSync(join(root, 'data/conformance', rel)), `${rel} present`).toBe(true);
    }
  });

  it('VERSIONS is generated from the registry, not hand-maintained', () => {
    const siteTs = readFileSync(join(root, 'src/data/site.ts'), 'utf8');
    expect(siteTs).toMatch(/from\s+['"]\.\/generated\/registry['"]/);
    expect(siteTs).not.toMatch(/export\s+const\s+VERSIONS\s*=/);

    const versions = snapshot('registry/versions.json');
    const byId = new Map(versions.packages.map((pkg: { id: string }) => [pkg.id, pkg]));
    const mapping: Record<string, string> = {
      gem: 'moxml-ruby',
      rs: 'moxml-rs',
      ts: 'moxml-ts',
      py: 'moxml-py',
      canon: 'canon-ruby',
      canonRs: 'canon-rs',
      canonPy: 'canon-py',
      canonTs: 'canon-ts',
    };
    for (const [key, id] of Object.entries(mapping)) {
      const pkg = byId.get(id) as { version: string | null; released_version: string | null };
      expect(pkg, `${id} present in snapshot`).toBeDefined();
      const expected = pkg.released_version ?? pkg.version;
      expect((VERSIONS as Record<string, string>)[key], `VERSIONS.${key}`).toBe(expected);
    }
    expect(VERSIONS.updated).toBe(versions.updated);
    expect(REGISTRY_PACKAGES.map((pkg) => pkg.id)).toEqual(
      versions.packages.map((pkg: { id: string }) => pkg.id),
    );
  });

  it('the registry package and pin tables are complete', () => {
    expect(new Set(REGISTRY_PACKAGES.map((pkg) => pkg.id)).size).toBe(REGISTRY_PACKAGES.length);
    for (const kind of ['moxml-runtime', 'canon-runtime', 'engine', 'engine-binding']) {
      expect(REGISTRY_PACKAGES.some((pkg) => pkg.kind === kind), kind).toBe(true);
    }
    const pins = snapshot('dist/pins.json');
    expect(REGISTRY_PINS).toHaveLength(pins.pins.length);
    for (const pin of REGISTRY_PINS) {
      expect(pin.id.length).toBeGreaterThan(3);
      expect(pin.consumer.length).toBeGreaterThan(1);
      expect(pin.dependency.length).toBeGreaterThan(1);
      expect(pin.kind.length).toBeGreaterThan(3);
    }
    expect(CORPUS_PIN.repo).toBe('moxml/conformance');
    expect(CORPUS_PIN.version).toBe(snapshot('registry/versions.json').corpus.version);
    expect(CORPUS_PIN.ref).toMatch(/^[0-9a-f]{40}$/);
  });

  it('the generated pages exist, are in the docs nav and carry the snapshot provenance', () => {
    const pages = [
      '/docs/versions',
      '/docs/canon/parity',
      '/docs/conformance/matrix',
      '/docs/standards-horizon',
    ];
    for (const href of pages) {
      expect(DOCS_NAV.some((entry) => entry.href === href), `${href} in DOCS_NAV`).toBe(true);
      const file = join(root, 'src/pages', `${href.slice(1)}.astro`);
      expect(existsSync(file), `${file} exists`).toBe(true);
      const content = readFileSync(file, 'utf8');
      expect(content, `${href} is generated`).toContain('@generated');
      expect(content, `${href} names the pinned ref`).toContain(CONFORMANCE_PIN.refShort);
      expect(content, `${href} links the field board`).toContain('field-board.adoc');
      expect(content, `${href} links canon#541`).toContain('canon/issues/541');
      expect(content, `${href} links canon#542`).toContain('canon/issues/542');
    }
  });

  it('the parity page mirrors the pinned parity manifest', () => {
    const parity = snapshot('dist/parity-matrix.json');
    expect(PARITY_OPERATIONS).toHaveLength(parity.operations.length);
    expect(PARITY_OPTIONS).toHaveLength(parity.options.length);
    expect(PARITY_RUNTIMES.map((rt) => rt.key).sort()).toEqual(
      Object.keys(parity.runtimes).sort(),
    );
    expect(PARITY_SUMMARY.operations).toBe(parity.operations.length);
    expect(PARITY_SUMMARY.runtimes).toBe(Object.keys(parity.runtimes).length);
    expect(PARITY_SUMMARY.cells).toBe(
      parity.operations.length * Object.keys(parity.runtimes).length,
    );
    expect(PARITY_GAPS).toHaveLength(PARITY_SUMMARY.gaps);
    for (const gap of PARITY_GAPS) {
      expect(['planned', 'in_review', 'missing']).toContain(gap.status);
    }
    const page = readFileSync(join(root, 'src/pages/docs/canon/parity.astro'), 'utf8');
    const firstOp = parity.operations[0];
    expect(page).toContain(firstOp.name);
    expect(page).toContain('gaps');
  });

  it('the conformance matrix page mirrors the corpus index and horizon coverage', () => {
    const corpus = snapshot('corpus.json');
    const coverage = snapshot('registry/standards-horizon.coverage.json');
    expect(CONFORMANCE_MATRIX.families).toHaveLength(corpus.families.length);
    expect(CONFORMANCE_MATRIX.summary.cases).toBe(
      corpus.families.reduce((sum: number, f: { case_count: number }) => sum + f.case_count, 0),
    );
    expect(CONFORMANCE_MATRIX.summary.hazards).toBe(
      corpus.families.reduce((sum: number, f: { hazard_count: number }) => sum + f.hazard_count, 0),
    );
    expect(CONFORMANCE_MATRIX.corpusVersion).toBe(corpus.version);
    expect(CONFORMANCE_MATRIX.corpusDigest).toBe(coverage.corpus.digest);
    const jcs = CONFORMANCE_MATRIX.families.find((family) => family.id === 'jcs');
    expect(jcs?.standards.map((s) => s.id)).toEqual(
      expect.arrayContaining(['rfc-8785-jcs', 'ostera-ts-1000']),
    );
    const page = readFileSync(join(root, 'src/pages/docs/conformance/matrix.astro'), 'utf8');
    for (const family of corpus.families) {
      expect(page).toContain(family.id);
    }
  });

  it('the standards-horizon page mirrors the registry and coverage report', () => {
    const registry = snapshot('registry/standards-horizon.json');
    const coverage = snapshot('registry/standards-horizon.coverage.json');
    expect(HORIZON.entries).toHaveLength(registry.entries.length);
    expect(HORIZON.registryUpdated).toBe(registry.updated);
    expect(HORIZON.review.nextReviewDue).toBe(registry.review.next_review_due);
    expect(HORIZON.summary).toEqual(coverage.summary);
    expect(HORIZON.deadlines).toHaveLength(coverage.deadlines.length);
    const dates = HORIZON.deadlines.map((d) => d.date);
    expect([...dates].sort()).toEqual(dates);
    for (const entry of HORIZON.entries) {
      expect(entry.url).toMatch(/^https:\/\//);
      expect(['covered', 'partial', 'none']).toContain(entry.corpus.coverage);
      if (entry.corpus.coverage === 'partial') {
        expect(entry.corpus.gaps.length).toBeGreaterThan(0);
      }
    }
    const page = readFileSync(join(root, 'src/pages/docs/standards-horizon.astro'), 'utf8');
    expect(page).toContain(HORIZON.review.nextReviewDue);
    for (const entry of HORIZON.entries) {
      expect(page).toContain(entry.id);
    }
  });

  it('generated pages link each other and the generated docs are cross-linked from hand pages', () => {
    const versions = readFileSync(join(root, 'src/pages/docs/versions.astro'), 'utf8');
    for (const href of ['/docs/canon/parity', '/docs/conformance/matrix', '/docs/standards-horizon']) {
      expect(versions).toContain(href);
    }
    const conformance = readFileSync(join(root, 'src/pages/docs/conformance.astro'), 'utf8');
    expect(conformance).toContain('/docs/conformance/matrix');
    expect(conformance).toContain('/docs/standards-horizon');
    expect(conformance).toContain('/docs/versions');
    expect(conformance).toContain('/docs/canon/parity');
    const canonRuntimes = readFileSync(join(root, 'src/pages/docs/canon/runtimes.astro'), 'utf8');
    expect(canonRuntimes).toContain('/docs/canon/parity');
    expect(canonRuntimes).toContain('/docs/versions');
    const canonDocs = readFileSync(join(root, 'src/pages/docs/canon.astro'), 'utf8');
    expect(canonDocs).toContain('/canon/playground');
    expect(canonDocs).toContain('/docs/canon/parity');
    const changelog = readFileSync(join(root, 'src/pages/changelog.astro'), 'utf8');
    for (const href of ['/docs/versions', '/docs/conformance/matrix', '/docs/standards-horizon', '/docs/canon/parity']) {
      expect(changelog, `changelog links ${href}`).toContain(href);
    }
    const blog = readFileSync(join(root, 'src/pages/blog/[...slug].astro'), 'utf8');
    for (const href of ['/docs/versions', '/docs/conformance/matrix', '/docs/standards-horizon', '/canon/playground']) {
      expect(blog, `release notes link ${href}`).toContain(href);
    }
  });
});

describe('staleness gates detect drift (negative paths)', () => {
  it('generate-site --check fails on stale generated output and on a tampered snapshot', () => {
    const temp = mkdtempSync(join(tmpdir(), 'moxml-site-generate-'));
    try {
      cpSync(join(root, 'data'), join(temp, 'data'), { recursive: true });
      const write = spawnSync(process.execPath, ['scripts/generate-site.mjs', '--root', temp], {
        cwd: root,
        encoding: 'utf8',
      });
      expect(write.status, write.stderr).toBe(0);
      const fresh = spawnSync(
        process.execPath,
        ['scripts/generate-site.mjs', '--check', '--root', temp],
        { cwd: root, encoding: 'utf8' },
      );
      expect(fresh.status, fresh.stderr).toBe(0);

      const generated = join(temp, 'src/data/generated/registry.ts');
      writeFileSync(generated, `${readFileSync(generated, 'utf8')}\n// hand edit\n`);
      const stale = spawnSync(
        process.execPath,
        ['scripts/generate-site.mjs', '--check', '--root', temp],
        { cwd: root, encoding: 'utf8' },
      );
      expect(stale.status).toBe(1);
      expect(stale.stderr).toContain('src/data/generated/registry.ts');
      expect(stale.stderr).toContain('npm run generate:site');

      // Restore, then tamper with a snapshot artifact instead.
      writeFileSync(generated, readFileSync(generated, 'utf8').replace(/\n\/\/ hand edit\n$/, ''));
      const snapshotFile = join(temp, 'data/conformance/registry/versions.json');
      writeFileSync(snapshotFile, `${readFileSync(snapshotFile, 'utf8')}\n`);
      const tampered = spawnSync(
        process.execPath,
        ['scripts/generate-site.mjs', '--check', '--root', temp],
        { cwd: root, encoding: 'utf8' },
      );
      expect(tampered.status).toBe(1);
      expect(tampered.stderr).toContain('snapshot digest mismatch');
    } finally {
      rmSync(temp, { recursive: true, force: true });
    }
  });

  it('check-site-versions fails on a hand-typed stale version or a hand-written VERSIONS object', () => {
    const temp = mkdtempSync(join(tmpdir(), 'moxml-site-versions-'));
    try {
      cpSync(join(root, 'data/conformance'), join(temp, 'data/conformance'), { recursive: true });
      writeFileSync(
        join(temp, 'data/version-claims.json'),
        JSON.stringify({ schema: 'moxml-site-version-claims/1', claims: [] }),
      );
      cpSync(join(root, 'package.json'), join(temp, 'package.json'));
      mkdirSync(join(temp, 'src/data'), { recursive: true });
      mkdirSync(join(temp, 'src/pages'), { recursive: true });
      writeFileSync(
        join(temp, 'src/data/site.ts'),
        "import { VERSIONS } from './generated/registry';\nexport { VERSIONS };\n",
      );

      const clean = spawnSync(process.execPath, ['scripts/check-site-versions.mjs', '--root', temp], {
        cwd: root,
        encoding: 'utf8',
      });
      expect(clean.status, clean.stderr).toBe(0);

      writeFileSync(join(temp, 'src/pages/stale.astro'), '<p>canon 0.3.157 on RubyGems</p>\n');
      const stale = spawnSync(process.execPath, ['scripts/check-site-versions.mjs', '--root', temp], {
        cwd: root,
        encoding: 'utf8',
      });
      expect(stale.status).toBe(1);
      expect(stale.stderr).toContain('src/pages/stale.astro');
      expect(stale.stderr).toContain('canon 0.3.157');

      rmSync(join(temp, 'src/pages/stale.astro'));
      writeFileSync(
        join(temp, 'src/data/site.ts'),
        "export const VERSIONS = { canon: '0.3.161' } as const;\n",
      );
      const literal = spawnSync(process.execPath, ['scripts/check-site-versions.mjs', '--root', temp], {
        cwd: root,
        encoding: 'utf8',
      });
      expect(literal.status).toBe(1);
      expect(literal.stderr).toContain('hand-written VERSIONS');
    } finally {
      rmSync(temp, { recursive: true, force: true });
    }
  });
});
