#!/usr/bin/env node
// moxml cross-language benchmark runner.
//
// Runs every available runtime script in round-robin (interleaved), validates
// that every engine processed the same workload bytes and produced the same
// structural checksums, aggregates medians and writes src/data/benchmarks.json
// for the /benchmarks page.
//
// Usage:
//   node scripts/bench/run.mjs [--rounds N] [--only id1,id2] [--out path]
//
// Protocol and per-runtime reproduction commands: scripts/bench/README.md

import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const RUST_DIR = join(HERE, 'rust');
const RUST_BIN = join(RUST_DIR, 'target', 'release', 'bench');

const FIELDS_PER_RECORD = 4;
const WORKLOADS = { small: 250, large: 12000 };
const EXPR = '//field[@unit="u2"]';

function parseArgs(argv) {
  const opts = { rounds: 11, only: null, out: join(ROOT, 'src/data/benchmarks.json') };
  for (let i = 0; i < argv.length; i++) {
    switch (argv[i]) {
      case '--rounds': opts.rounds = Number(argv[++i]); break;
      case '--only': opts.only = new Set(argv[++i].split(',').map((s) => s.trim())); break;
      case '--out': opts.out = argv[++i]; break;
      case '--help':
        console.log('usage: node scripts/bench/run.mjs [--rounds N] [--only id1,id2] [--out path]');
        process.exit(0);
        break;
      default:
        console.error(`unknown argument: ${argv[i]}`);
        process.exit(2);
    }
  }
  return opts;
}

// The workload generator must stay byte-identical to every runtime script.
function generateCatalog(records) {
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

function expectedWalk(records) {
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

function sameChecksum(a, b) {
  return (
    a &&
    b &&
    a.elements === b.elements &&
    a.name_chars === b.name_chars &&
    a.text_chars === b.text_chars
  );
}

const ENGINES = [
  {
    id: 'moxml-ruby',
    family: 'moxml',
    language: 'Ruby',
    cmd: ['ruby', join(HERE, 'moxml_ruby.rb')],
  },
  {
    id: 'nokogiri',
    family: 'baseline',
    language: 'Ruby',
    cmd: ['ruby', join(HERE, 'nokogiri.rb')],
  },
  {
    id: 'moxml-py',
    family: 'moxml',
    language: 'Python',
    cmd: ['python3', join(HERE, 'moxml_py.py')],
  },
  {
    id: 'lxml',
    family: 'baseline',
    language: 'Python',
    cmd: ['python3', join(HERE, 'lxml_bench.py')],
  },
  {
    id: 'moxml-ts',
    family: 'moxml',
    language: 'TypeScript',
    cmd: ['node', '--expose-gc', join(HERE, 'moxml_ts.mjs')],
  },
  {
    id: 'browser-domparser',
    family: 'baseline',
    language: 'JavaScript (Chromium)',
    cmd: ['python3', join(HERE, 'browser_domparser.py')],
    needsBrowser: true,
  },
  {
    id: 'moxml-rs',
    family: 'moxml',
    language: 'Rust',
    cmd: null,
    rustEngine: 'moxml',
  },
  {
    id: 'quick-xml',
    family: 'baseline',
    language: 'Rust',
    cmd: null,
    rustEngine: 'quick-xml',
  },
];

function engineCmd(engine) {
  if (engine.cmd) return engine.cmd;
  return [RUST_BIN, '--engine', engine.rustEngine];
}

function runSync(cmd, args = [], opts = {}) {
  return spawnSync(cmd, args, {
    cwd: opts.cwd ?? ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    timeout: opts.timeout ?? 600000,
    env: process.env,
  });
}

function commandVersion(cmd, args) {
  const res = runSync(cmd, args, { timeout: 15000 });
  if (res.status !== 0) return null;
  return (res.stdout || res.stderr || '').trim().split('\n')[0] || null;
}

function stripToolName(version, tool) {
  if (!version) return null;
  return version.replace(new RegExp(`^${tool}\\s+`, 'i'), '').trim();
}

function buildRust() {
  const attempts = [
    ['build', '--release', '--offline'],
    ['build', '--release'],
  ];
  let lastErr = '';
  for (const args of attempts) {
    const res = runSync('cargo', args, { timeout: 600000, cwd: RUST_DIR });
    if (res.status === 0) {
      return existsSync(RUST_BIN) ? null : 'cargo build succeeded but bench binary is missing';
    }
    lastErr = (res.stderr || res.stdout || '').trim().split('\n').slice(-3).join(' ');
  }
  return `cargo build failed: ${lastErr}`;
}

function checkLoad(warned) {
  const forced = process.env.BENCH_FORCE === '1';
  const load = os.loadavg()[0];
  const cpus = os.cpus().length;
  const budget = cpus / 2;
  if (load <= budget) return load;
  const message = `1-minute load ${load.toFixed(2)} exceeds half the CPU count (${budget.toFixed(1)} of ${cpus}); stop background work or set BENCH_FORCE=1 for a smoke run (numbers are not publishable)`;
  if (forced) {
    if (!warned) console.error(`bench runner: WARNING forced past load gate — ${message}`);
    return load;
  }
  console.error(`bench runner: refusing to measure — ${message}`);
  process.exit(2);
}

function invoke(engine, extraArgs) {
  const res = runSync(engineCmd(engine)[0], [...engineCmd(engine).slice(1), ...extraArgs]);
  if (res.error) return { ok: false, reason: res.error.message };
  if (res.status !== 0) {
    const lines = (res.stderr || '').trim().split('\n').filter(Boolean);
    const last = lines.length ? lines[lines.length - 1] : '';
    return { ok: false, reason: last ? `${last} (exit ${res.status})` : `exit ${res.status}` };
  }
  try {
    return { ok: true, data: JSON.parse(res.stdout) };
  } catch (err) {
    return { ok: false, reason: `invalid JSON output: ${err.message}` };
  }
}

function median(sorted) {
  const n = sorted.length;
  return n % 2 === 1 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
}

function percentileNearestRank(sorted, p) {
  const idx = Math.max(0, Math.ceil(p * sorted.length) - 1);
  return sorted[Math.min(idx, sorted.length - 1)];
}

function round3(x) {
  return Math.round(x * 1000) / 1000;
}

function toolchainVersions() {
  const versions = {};
  const node = process.version;
  if (node) versions.node = node;
  for (const [key, cmd, args] of [
    ['ruby', 'ruby', ['--version']],
    ['python', 'python3', ['--version']],
    ['rustc', 'rustc', ['--version']],
    ['cargo', 'cargo', ['--version']],
  ]) {
    const v = stripToolName(commandVersion(cmd, args), key);
    if (v) versions[key] = v;
  }
  return versions;
}

function environmentMetadata() {
  const cpuList = os.cpus();
  let osName = `${os.type()} ${os.release()}`;
  if (os.platform() === 'darwin') {
    const product = commandVersion('sw_vers', ['-productVersion']);
    if (product) osName = `macOS ${product}`;
  }
  const gitHead = runSync('git', ['rev-parse', '--short', 'HEAD'], { timeout: 10000 });
  return {
    os: osName,
    kernel: `${os.type()} ${os.release()}`,
    arch: os.arch(),
    cpu: cpuList[0]?.model?.trim() ?? 'unknown',
    cpus: cpuList.length,
    memory_gb: Math.round((os.totalmem() / 1073741824) * 10) / 10,
    toolchains: toolchainVersions(),
    site_commit: gitHead.status === 0 ? gitHead.stdout.trim() : null,
  };
}

function fail(points) {
  for (const point of points) console.error(`bench runner: FAIL ${point}`);
  process.exit(1);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const loadGateForced = process.env.BENCH_FORCE === '1';
  const loadAtStart = checkLoad(false);
  let maxLoad = loadAtStart;

  const workloadSpecs = {};
  for (const [name, records] of Object.entries(WORKLOADS)) {
    const xml = generateCatalog(records);
    workloadSpecs[name] = {
      records,
      fields_per_record: FIELDS_PER_RECORD,
      bytes: Buffer.byteLength(xml, 'utf8'),
      sha256: createHash('sha256').update(xml, 'utf8').digest('hex'),
      expected_walk: expectedWalk(records),
    };
  }

  const selected = ENGINES.filter((e) => !opts.only || opts.only.has(e.id));
  const notMeasured = [];

  if (selected.some((e) => e.rustEngine)) {
    const buildError = buildRust();
    if (buildError) {
      for (const e of selected.filter((x) => x.rustEngine)) {
        notMeasured.push({ id: e.id, reason: buildError });
      }
    }
  }

  let available = selected.filter((e) => !notMeasured.some((nm) => nm.id === e.id));
  const meta = new Map();
  const memory = new Map();
  const unsupported = new Map();
  const checks = new Map();
  const notes = new Map();
  const samples = new Map();

  // Probe each engine with its memory mode: cheap, yields metadata and the
  // peak RSS measurement, and catches missing dependencies before the rounds.
  for (const engine of [...available]) {
    const res = invoke(engine, ['--mode', 'memory']);
    if (!res.ok) {
      notMeasured.push({ id: engine.id, reason: res.reason });
      available = available.filter((e) => e !== engine);
      continue;
    }
    const data = res.data;
    if (data.workloads) {
      for (const [name, spec] of Object.entries(workloadSpecs)) {
        const reported = data.workloads[name]?.bytes;
        if (reported !== undefined && reported !== spec.bytes) {
          fail([`${engine.id} reports ${name} workload ${reported} bytes, expected ${spec.bytes}`]);
        }
      }
    }
    meta.set(engine.id, {
      language: data.language,
      runtime: data.runtime_version,
      library: data.library,
      clock: data.clock,
    });
    memory.set(engine.id, data.memory ?? null);
    if (data.unsupported?.memory) {
      unsupported.set(engine.id, { ...(unsupported.get(engine.id) ?? {}), memory: data.unsupported.memory });
    }
    samples.set(engine.id, {});
  }

  const rounds = opts.rounds;
  for (let round = 1; round <= rounds; round++) {
    maxLoad = Math.max(maxLoad, checkLoad(true));
    for (const engine of [...available]) {
      const res = invoke(engine, ['--reps', '1', '--warmup', '1']);
      if (!res.ok) {
        notMeasured.push({ id: engine.id, reason: `round ${round}: ${res.reason}` });
        available = available.filter((e) => e !== engine);
        continue;
      }
      const data = res.data;
      for (const [name, spec] of Object.entries(workloadSpecs)) {
        const reported = data.workloads?.[name]?.bytes;
        if (reported !== undefined && reported !== spec.bytes) {
          fail([`${engine.id} round ${round}: ${name} workload ${reported} bytes, expected ${spec.bytes}`]);
        }
        const bucket = samples.get(engine.id);
        bucket[name] ??= {};
        for (const [op, values] of Object.entries(data.samples?.[name] ?? {})) {
          bucket[name][op] ??= [];
          if (!Array.isArray(values) || values.length === 0) {
            fail([`${engine.id} round ${round}: ${name}/${op} has no samples`]);
          }
          bucket[name][op].push(...values);
        }
      }
      if (data.unsupported && Object.keys(data.unsupported).length > 0) {
        const merged = { ...(unsupported.get(engine.id) ?? {}), ...data.unsupported };
        unsupported.set(engine.id, merged);
      }
      if (data.notes && !notes.has(engine.id)) notes.set(engine.id, data.notes);
      if (data.checks) {
        const previous = checks.get(engine.id);
        const serialized = JSON.stringify(data.checks);
        if (previous === undefined) {
          checks.set(engine.id, serialized);
        } else if (previous !== serialized) {
          fail([`${engine.id} round ${round}: checksum/check payload changed between rounds`]);
        }
      }
    }
    console.error(`bench runner: round ${round}/${rounds} done (${available.length} engines)`);
  }

  for (const engine of selected) {
    if (notMeasured.some((nm) => nm.id === engine.id)) continue;
    if (!samples.get(engine.id)) continue;
    for (const [name, bucket] of Object.entries(samples.get(engine.id))) {
      if (Object.keys(bucket).length === 0) {
        fail([`${engine.id}: no samples collected for workload ${name}`]);
      }
    }
  }

  // Validate checksums across engines: every engine traversed/built the same tree.
  const validationFailures = [];
  for (const engine of available) {
    const raw = checks.get(engine.id);
    if (!raw) continue;
    const parsed = JSON.parse(raw);
    for (const [name, spec] of Object.entries(workloadSpecs)) {
      const c = parsed[name];
      if (!c) continue;
      const expect = spec.expected_walk;
      if (c.parse_root !== undefined && c.parse_root !== 'catalog') {
        validationFailures.push(`${engine.id}/${name}: parse_root ${c.parse_root}`);
      }
      if (c.xpath_count !== undefined && c.xpath_count !== spec.records) {
        validationFailures.push(`${engine.id}/${name}: xpath_count ${c.xpath_count}, expected ${spec.records}`);
      }
      for (const key of ['walk', 'build_walk', 'parse_counts']) {
        if (c[key] !== undefined && !sameChecksum(c[key], expect)) {
          validationFailures.push(`${engine.id}/${name}: ${key} ${JSON.stringify(c[key])}, expected ${JSON.stringify(expect)}`);
        }
      }
    }
  }
  if (validationFailures.length > 0) fail(validationFailures);

  const enginesOut = available.map((engine) => {
    const m = meta.get(engine.id);
    const bucket = samples.get(engine.id);
    const results = {};
    for (const [name, ops] of Object.entries(bucket)) {
      results[name] = {};
      for (const [op, values] of Object.entries(ops)) {
        const sorted = [...values].sort((a, b) => a - b);
        results[name][op] = {
          p50_us: round3(median(sorted)),
          p99_us: round3(percentileNearestRank(sorted, 0.99)),
          n: sorted.length,
        };
      }
    }
    return {
      id: engine.id,
      family: engine.family,
      language: m.language,
      runtime: m.runtime,
      library: m.library,
      clock: m.clock,
      results,
      memory: memory.get(engine.id) ?? null,
      checks: checks.has(engine.id) ? JSON.parse(checks.get(engine.id)) : null,
      unsupported: unsupported.get(engine.id) ?? {},
      notes: notes.get(engine.id) ?? [],
    };
  });

  const workloadsOut = {};
  for (const [name, spec] of Object.entries(workloadSpecs)) {
    workloadsOut[name] = {
      records: spec.records,
      fields_per_record: spec.fields_per_record,
      bytes: spec.bytes,
      sha256: spec.sha256,
    };
  }

  const env = environmentMetadata();
  env.load_average_1m_start = Math.round(loadAtStart * 100) / 100;
  env.load_average_1m_max = Math.round(maxLoad * 100) / 100;

  const document = {
    schema: 'moxml-bench/1',
    generated_at: new Date().toISOString(),
    protocol: {
      rounds,
      warmup_per_round: 1,
      load_gate_forced: loadGateForced,
      samples_per_engine: rounds,
      interleaving: `engines run round-robin; each round invokes every engine once (--reps 1 --warmup 1) so all engines are sampled in the same thermal window`,
      aggregation: 'p50 is the median; p99 is nearest-rank (with 11 samples p99 is the maximum)',
      clock:
        'process CPU time (Ruby CLOCK_PROCESS_CPUTIME_ID, Python time.process_time, Node process.cpuUsage, Rust CLOCK_PROCESS_CPUTIME_ID); browser DOMParser uses performance.now wall time',
      load_gate: 'the runner refuses to measure when the 1-minute load average exceeds half the CPU count (BENCH_FORCE=1 overrides for smoke runs)',
      memory: 'peak RSS (ru_maxrss / Node maxRSS) of a separate process that parses the large workload once; includes runtime and engine shared-library footprint; browser not measured',
      reproducibility:
        'node scripts/bench/run.mjs; per-runtime commands and prerequisites are in scripts/bench/README.md',
      verification:
        'every engine reports workload byte length and a structural checksum (elements, name chars, direct text chars) for walk and build; the runner rejects any mismatch',
    },
    environment: env,
    workloads: workloadsOut,
    operations: {
      parse: {
        label: 'Parse',
        description: 'Parse the workload XML into the engine document model (quick-xml: full streaming event pass, no tree).',
      },
      serialize: {
        label: 'Serialize',
        description: 'Serialize the parsed document back to XML (quick-xml: streaming Reader to Writer round-trip).',
      },
      xpath: {
        label: 'XPath',
        description: `Count nodes matching ${EXPR}.`,
      },
      build: {
        label: 'Build',
        description: 'Construct the same document programmatically through the engine builder API (quick-xml: streaming Writer events).',
      },
      walk: {
        label: 'Walk',
        description: 'Document-order traversal reading every element name and direct text node, accumulating a checksum.',
      },
    },
    engines: enginesOut,
    not_measured: notMeasured,
  };

  mkdirSync(dirname(opts.out), { recursive: true });
  writeFileSync(opts.out, JSON.stringify(document, null, 2) + '\n');
  console.error(`bench runner: wrote ${opts.out} (${enginesOut.length} engines measured, ${notMeasured.length} not measured)`);
  for (const engine of enginesOut) {
    const large = engine.results.large ?? {};
    const summary = Object.entries(large)
      .map(([op, r]) => `${op} ${r.p50_us >= 1000 ? (r.p50_us / 1000).toFixed(2) + 'ms' : r.p50_us.toFixed(1) + 'µs'}`)
      .join(' ');
    console.log(`${engine.id.padEnd(18)} large: ${summary}`);
  }
  for (const nm of notMeasured) console.log(`${nm.id.padEnd(18)} NOT MEASURED: ${nm.reason}`);
}

main();
