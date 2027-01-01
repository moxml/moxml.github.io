import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { REPORTS } from '../src/data/reports';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('implementation reports data', () => {
  it('the reports page exists', () => {
    expect(existsSync(join(root, 'src/pages/reports.astro'))).toBe(true);
  });

  it('exports generated suite metadata and result rows', () => {
    const data = REPORTS as unknown as {
      generated_at: string;
      suites: Record<string, { title: string; source_url: string; version: string; sha256: string | null; total: number }>;
      implementations: Record<
        string,
        { version: string; suites: Record<string, { metrics: { passed: number; scored: number; total: number; pass_rate: number } }> }
      >;
      not_wired: { id: string; status: string; reason: string }[];
    };
    expect(data.generated_at).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(Object.keys(data.suites)).toEqual(
      expect.arrayContaining(['xmlts', 'html5lib-tree-construction', 'xsd']),
    );
    for (const suite of Object.values(data.suites)) {
      expect(suite.title.length).toBeGreaterThan(5);
      expect(suite.source_url).toMatch(/^https:\/\//);
      if (suite.sha256) {
        expect(suite.sha256).toMatch(/^[0-9a-f]{64}$/);
      } else {
        // git-pinned suites without an archive hash carry the commit in version
        expect(suite.version).toMatch(/@[0-9a-f]{40}$/);
      }
      expect(suite.total).toBeGreaterThan(0);
    }
    for (const impl of Object.values(data.implementations)) {
      expect(impl.version).toMatch(/^\d+(\.\d+){2,3}$/);
      expect(Object.keys(impl.suites).length).toBeGreaterThan(0);
      for (const result of Object.values(impl.suites)) {
        const m = result.metrics;
        expect(m.passed).toBeGreaterThanOrEqual(0);
        expect(m.passed).toBeLessThanOrEqual(m.scored);
        expect(m.scored).toBeLessThanOrEqual(m.total);
        expect(m.pass_rate).toBeGreaterThanOrEqual(0);
        expect(m.pass_rate).toBeLessThanOrEqual(1);
      }
    }
    expect(data.not_wired.length).toBeGreaterThan(0);
    for (const entry of data.not_wired) {
      expect(entry.status).toBe('not_yet_wired');
      expect(entry.reason.length).toBeGreaterThan(20);
    }
  });

  it('the conformance docs link to the reports page', () => {
    const page = readFileSync(join(root, 'src/pages/docs/conformance.astro'), 'utf8');
    expect(page).toContain('href="/reports"');
  });
});
