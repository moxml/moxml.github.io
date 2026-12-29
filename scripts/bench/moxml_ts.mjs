#!/usr/bin/env node
// moxml cross-language benchmark — TypeScript runtime (@moxml/moxml).
//
// Same protocol and workload as the other runtime scripts; see README.md in
// this directory. The package is resolved from scripts/bench/node_deps (run
// `npm --prefix scripts/bench/node_deps ci` to install the pinned version).
//
// Usage:
//   node --expose-gc scripts/bench/moxml_ts.mjs [--reps N] [--warmup N] [--mode bench|memory]
//   node scripts/bench/moxml_ts.mjs --print-workload small|large

import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ENGINE = 'moxml-ts';
const EXPR = '//field[@unit="u2"]';
const FIELDS_PER_RECORD = 4;
const WORKLOADS = { small: 250, large: 12000 };

function parseArgs(argv) {
  const opts = { reps: 9, warmup: 2, mode: 'bench', printWorkload: null };
  for (let i = 0; i < argv.length; i++) {
    switch (argv[i]) {
      case '--reps': opts.reps = Number(argv[++i]); break;
      case '--warmup': opts.warmup = Number(argv[++i]); break;
      case '--mode': opts.mode = argv[++i]; break;
      case '--print-workload': opts.printWorkload = argv[++i]; break;
      default:
        console.error(`unknown argument: ${argv[i]}`);
        process.exit(2);
    }
  }
  return opts;
}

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

function cpuUs() {
  const u = process.cpuUsage();
  return u.user + u.system;
}

async function measure(reps, warmup, fn) {
  let last;
  for (let i = 0; i < warmup; i++) last = await fn();
  const samples = [];
  for (let i = 0; i < reps; i++) {
    if (globalThis.gc) globalThis.gc();
    const t0 = cpuUs();
    last = await fn();
    samples.push(cpuUs() - t0);
  }
  return [samples, last];
}

function walkNode(node, acc) {
  acc.elements += 1;
  acc.name_chars += (node.name() ?? '').length;
  for (const child of node.children()) {
    const name = child.name() ?? '';
    if (name.length > 0) {
      walkNode(child, acc);
    } else {
      acc.text_chars += (child.text() ?? '').length;
    }
  }
}

function walkTree(root) {
  const acc = { elements: 0, name_chars: 0, text_chars: 0 };
  walkNode(root, acc);
  return acc;
}

async function buildDoc(moxml, records) {
  const doc = await moxml.createDocument();
  const root = doc.createElement('catalog');
  root.setAttribute('version', '1');
  for (let i = 0; i < records; i++) {
    const record = doc.createElement('record');
    record.setAttribute('id', `r${i}`);
    record.setAttribute('kind', `k${i % 3}`);
    for (let j = 0; j < FIELDS_PER_RECORD; j++) {
      const field = doc.createElement('field');
      field.setAttribute('name', `f${j}`);
      field.setAttribute('unit', `u${j}`);
      field.addChild(doc.createText(`value ${i}.${j}`));
      record.addChild(field);
    }
    root.addChild(record);
  }
  doc.setRoot(root);
  return doc;
}

async function loadMoxml() {
  const require = createRequire(join(HERE, 'node_deps', 'package.json'));
  const entry = require.resolve('@moxml/moxml');
  const mod = await import(pathToFileURL(entry).href);
  const pkg = JSON.parse(readFileSync(join(dirname(entry), '..', 'package.json'), 'utf8'));
  return { mod, version: pkg.version };
}

function metadata(version) {
  return {
    schema: 'moxml-bench/1',
    engine: ENGINE,
    language: 'JavaScript (Node.js)',
    runtime_version: process.version,
    library: {
      name: '@moxml/moxml',
      version,
      detail: 'WebAssembly (moxml-wasm + leptris-wasm)',
      source: 'npm',
    },
    clock: 'cpu',
  };
}

async function runBench(opts, moxml, version) {
  const result = metadata(version);
  result.mode = 'bench';
  result.workloads = {};
  result.samples = {};
  result.checks = {};
  result.unsupported = {};
  result.notes = [
    'walk recurses through Node#children (the DOM-style traversal measured for the other engines; names and direct text children are read) rather than the batched elementRows face.',
    `xpath evaluates ${EXPR} through Document#xpathCount.`,
  ];

  for (const [name, records] of Object.entries(WORKLOADS)) {
    const xml = generateCatalog(records);
    result.workloads[name] = {
      records,
      fields_per_record: FIELDS_PER_RECORD,
      bytes: Buffer.byteLength(xml, 'utf8'),
    };
    const samples = {};
    const checks = {};

    let doc;
    [samples.parse, doc] = await measure(opts.reps, opts.warmup, () => moxml.parse(xml));
    checks.parse_root = doc.rootName();

    let serialized;
    [samples.serialize, serialized] = await measure(opts.reps, opts.warmup, () => doc.toXml());
    checks.serialize_bytes = Buffer.byteLength(serialized, 'utf8');

    [samples.xpath, checks.xpath_count] = await measure(opts.reps, opts.warmup, () =>
      doc.xpathCount(EXPR),
    );

    let built;
    [samples.build, built] = await measure(opts.reps, opts.warmup, () => buildDoc(moxml, records));
    checks.build_walk = walkTree(built.root());

    [samples.walk, checks.walk] = await measure(opts.reps, opts.warmup, () =>
      walkTree(doc.root()),
    );

    result.samples[name] = samples;
    result.checks[name] = checks;
  }
  return result;
}

async function runMemory(moxml, version) {
  const xml = generateCatalog(WORKLOADS.large);
  const doc = await moxml.parse(xml);
  if (doc.rootName() !== 'catalog') throw new Error('unexpected root');
  const result = metadata(version);
  result.mode = 'memory';
  result.memory = {
    workload: 'large',
    kind: 'maxRSS',
    peak_rss_bytes: process.resourceUsage().maxRSS * 1024,
  };
  return result;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.printWorkload) {
  const records = WORKLOADS[opts.printWorkload];
  if (records === undefined) {
    console.error('unknown workload');
    process.exit(2);
  }
  process.stdout.write(generateCatalog(records));
  process.exit(0);
}

const { mod: moxml, version } = await loadMoxml();
const out = opts.mode === 'memory' ? await runMemory(moxml, version) : await runBench(opts, moxml, version);
console.log(JSON.stringify(out));
