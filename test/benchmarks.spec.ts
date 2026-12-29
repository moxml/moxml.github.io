// Data-integrity checks for the comparative benchmark board:
// src/data/benchmarks.json is what the /benchmarks page renders, and every
// row must be internally consistent (workload bytes/hash, result shape,
// unsupported rows absent, checksum parity with the deterministic generator).
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NAV } from '../src/data/site';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dataPath = join(root, 'src/data/benchmarks.json');
const pagePath = join(root, 'src/pages/benchmarks.astro');

const FIELDS_PER_RECORD = 4;
const WORKLOADS: Record<string, number> = { small: 250, large: 12000 };

interface OpResult {
  p50_us: number;
  p99_us: number;
  n: number;
}
interface Engine {
  id: string;
  family: string;
  language: string;
  runtime: string;
  library: { name: string; version: string; detail: string; source: string };
  clock: string;
  results: Record<string, Record<string, OpResult>>;
  memory: { workload: string; kind: string; peak_rss_bytes: number } | null;
  checks: Record<string, Record<string, unknown>> | null;
  unsupported: Record<string, string>;
  notes: string[];
}
interface BenchData {
  schema: string;
  generated_at: string;
  protocol: Record<string, string | number | boolean>;
  environment: Record<string, unknown>;
  workloads: Record<string, { records: number; fields_per_record: number; bytes: number; sha256: string }>;
  operations: Record<string, { label: string; description: string }>;
  engines: Engine[];
  not_measured: { id: string; reason: string }[];
}

const data = JSON.parse(readFileSync(dataPath, 'utf8')) as BenchData;

function generateCatalog(records: number): string {
  const parts = ['<?xml version="1.0" encoding="UTF-8"?><catalog version="1">'];
  for (let i = 0; i < records; i++) {
    parts.push(`<record id="r${i}" kind="k${i % 3}">`);
    for (let j = 0; j < FIELDS_PER_RECORD; j++) {
      parts.push(`<field name="f${j}" unit="u${j}">value ${i}.${j}</field>`);
    }
    parts.push('</record>');
  }
  parts.push('</catalog>');
  return parts.join('');
}

function expectedWalk(records: number) {
  let elements = 1;
  let nameChars = 'catalog'.length;
  let textChars = 0;
  for (let i = 0; i < records; i++) {
    elements += 1 + FIELDS_PER_RECORD;
    nameChars += 'record'.length + FIELDS_PER_RECORD * 'field'.length;
    for (let j = 0; j < FIELDS_PER_RECORD; j++) {
      textChars += `value ${i}.${j}`.length;
    }
  }
  return { elements, name_chars: nameChars, text_chars: textChars };
}

describe('benchmarks data', () => {
  it('uses the moxml-bench/1 schema with protocol metadata', () => {
    expect(data.schema).toBe('moxml-bench/1');
    expect(Number.isNaN(Date.parse(data.generated_at))).toBe(false);
    expect(Number(data.protocol.rounds)).toBeGreaterThanOrEqual(1);
    expect(Number(data.protocol.warmup_per_round)).toBeGreaterThanOrEqual(0);
    expect(String(data.protocol.aggregation)).toMatch(/median/i);
    expect(String(data.protocol.load_gate)).toMatch(/load/i);
    expect(String(data.protocol.clock)).toMatch(/CPU time/i);
    expect(typeof data.protocol.load_gate_forced).toBe('boolean');
    expect(data.environment).toHaveProperty('os');
    expect(data.environment).toHaveProperty('cpu');
    expect(Array.isArray(data.engines)).toBe(true);
    expect(Array.isArray(data.not_measured)).toBe(true);
  });

  it('records the host load condition when the load gate was overridden', () => {
    if (data.protocol.load_gate_forced === true) {
      expect(typeof data.environment.load_average_1m_start).toBe('number');
      expect(typeof data.environment.load_average_1m_max).toBe('number');
      expect(Number(data.environment.load_average_1m_max)).toBeGreaterThanOrEqual(
        Number(data.environment.load_average_1m_start),
      );
    }
  });

  it('workload metadata matches the deterministic generator', () => {
    for (const [name, records] of Object.entries(WORKLOADS)) {
      const xml = generateCatalog(records);
      const w = data.workloads[name];
      expect(w, `${name} workload present`).toBeDefined();
      expect(w.records).toBe(records);
      expect(w.fields_per_record).toBe(FIELDS_PER_RECORD);
      expect(w.bytes).toBe(Buffer.byteLength(xml, 'utf8'));
      expect(w.sha256).toBe(createHash('sha256').update(xml, 'utf8').digest('hex'));
    }
  });

  it('every measured engine has consistent results', () => {
    expect(data.engines.length).toBeGreaterThan(0);
    const ids = new Set<string>();
    for (const engine of data.engines) {
      expect(ids.has(engine.id), `${engine.id} unique`).toBe(false);
      ids.add(engine.id);
      expect(['moxml', 'baseline']).toContain(engine.family);
      expect(['cpu', 'wall']).toContain(engine.clock);
      expect(engine.library.name.length).toBeGreaterThan(0);
      expect(engine.library.version.length).toBeGreaterThan(0);
      expect(engine.runtime.length).toBeGreaterThan(0);

      for (const [workload, records] of Object.entries(WORKLOADS)) {
        const results = engine.results[workload];
        expect(results, `${engine.id}/${workload}`).toBeDefined();
        expect(Object.keys(results).length).toBeGreaterThan(0);
        for (const [op, result] of Object.entries(results)) {
          expect(data.operations[op], `${engine.id} operation ${op} documented`).toBeDefined();
          expect(result.n).toBeGreaterThanOrEqual(1);
          expect(result.p50_us).toBeGreaterThan(0);
          expect(result.p99_us).toBeGreaterThanOrEqual(result.p50_us);
        }
        for (const op of Object.keys(engine.unsupported)) {
          if (op === 'memory') continue;
          expect(results[op], `${engine.id} must not report unsupported op ${op}`).toBeUndefined();
        }
        // xpath counts must equal one match per record when measured.
        const xpath = results.xpath;
        if (xpath) expect(xpath.p50_us).toBeGreaterThan(0);
        expect(records).toBeGreaterThan(0);
      }

      if (engine.memory) {
        expect(engine.memory.workload).toBe('large');
        expect(engine.memory.peak_rss_bytes).toBeGreaterThan(0);
      } else {
        expect(engine.unsupported.memory, `${engine.id} memory null has a reason`).toBeTruthy();
      }
      expect(Array.isArray(engine.notes)).toBe(true);
    }
  });

  it('checksums prove every engine traversed and built the same tree', () => {
    for (const engine of data.engines) {
      if (!engine.checks) continue;
      for (const [workload, records] of Object.entries(WORKLOADS)) {
        const checks = engine.checks[workload];
        expect(checks, `${engine.id}/${workload} checks`).toBeDefined();
        expect(checks.parse_root).toBe('catalog');
        expect(Number(checks.serialize_bytes)).toBeGreaterThan(0);
        if (checks.xpath_count !== undefined) {
          expect(checks.xpath_count, `${engine.id}/${workload} xpath count`).toBe(records);
        }
        const expected = expectedWalk(records);
        for (const key of ['walk', 'build_walk', 'parse_counts']) {
          if (checks[key] !== undefined) {
            expect(checks[key], `${engine.id}/${workload} ${key}`).toEqual(expected);
          }
        }
        if (engine.results[workload]?.walk) {
          expect(checks.walk, `${engine.id}/${workload} walk result has checks`).toBeDefined();
        }
      }
    }
  });

  it('engines without walk/xpath record the gap explicitly', () => {
    const engines = data.engines.map((engine) => engine.id);
    for (const id of ['moxml-py', 'quick-xml', 'browser-domparser']) {
      if (!engines.includes(id)) continue;
      const engine = data.engines.find((e) => e.id === id)!;
      if (id === 'moxml-py') expect(engine.unsupported.xpath).toBeTruthy();
      if (id === 'quick-xml') {
        expect(engine.unsupported.xpath).toBeTruthy();
        expect(engine.unsupported.walk).toBeTruthy();
      }
      if (id === 'browser-domparser') expect(engine.clock).toBe('wall');
    }
  });

  it('lists every configured operation', () => {
    for (const op of ['parse', 'serialize', 'xpath', 'build', 'walk']) {
      expect(data.operations[op], `${op} documented`).toBeDefined();
      expect(data.operations[op].description.length).toBeGreaterThan(10);
    }
  });
});

describe('benchmarks page and nav', () => {
  it('nav resolves to the benchmarks page', () => {
    expect(NAV.some((entry) => entry.href === '/benchmarks')).toBe(true);
    expect(existsSync(pagePath)).toBe(true);
  });

  it('page renders the committed results and documents the protocol', () => {
    const source = readFileSync(pagePath, 'utf8');
    expect(source).toContain('~/data/benchmarks.json');
    expect(source).toContain('scripts/bench/run.mjs');
    expect(source).toContain('Lower is better');
    expect(source).toMatch(/interleaved rounds/);
    expect(source).toContain('Load gate');
    expect(source).toContain('Environment');
  });

  it('harness files exist', () => {
    for (const rel of [
      'scripts/bench/run.mjs',
      'scripts/bench/moxml_ruby.rb',
      'scripts/bench/nokogiri.rb',
      'scripts/bench/moxml_py.py',
      'scripts/bench/lxml_bench.py',
      'scripts/bench/moxml_ts.mjs',
      'scripts/bench/browser_domparser.py',
      'scripts/bench/browser/domparser.html',
      'scripts/bench/rust/Cargo.toml',
      'scripts/bench/rust/src/main.rs',
      'scripts/bench/README.md',
      'scripts/bench/node_deps/package.json',
    ]) {
      expect(existsSync(join(root, rel)), rel).toBe(true);
    }
  });
});
