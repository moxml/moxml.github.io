#!/usr/bin/env node
// check-site-versions.mjs — staleness gate for hand-typed version claims.
//
// The site's current version numbers come from the pinned moxml/conformance
// snapshot (see scripts/generate-site.mjs). This script:
//
//   1. refuses a hand-written VERSIONS object in src/data/site.ts;
//   2. scans src/ (excluding generated data/pages, reports.ts, benchmarks.json
//      and blog content) for "<package> <semver>" mentions;
//   3. requires every mention to equal the package's current registry version,
//      unless data/version-claims.json registers it as a historical claim with
//      a reason (e.g. "shipped in canon 0.3.156");
//   4. verifies every registered historical claim is still present, is strictly
//      older than the current version, and verifies the @moxml/canon package
//      pin in package.json matches the registry's published canon-ts release.
//
// Exit code 0 = clean, 1 = stale/invalid claims.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

let ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === '--root') {
    const value = argv[++i];
    if (!value) {
      console.error('check-site-versions: --root needs a directory');
      process.exit(2);
    }
    ROOT = resolve(value);
  } else if (argv[i] === '-h' || argv[i] === '--help') {
    console.log('Usage: node scripts/check-site-versions.mjs [--root <dir>]');
    process.exit(0);
  } else {
    console.error(`check-site-versions: unknown argument: ${argv[i]}`);
    process.exit(2);
  }
}
const SNAPSHOT_DIR = join(ROOT, 'data/conformance');
const CLAIMS_PATH = join(ROOT, 'data/version-claims.json');
const SRC_DIR = join(ROOT, 'src');

const GENERATED_MARKERS = ['@generated'];
const EXCLUDED_FILES = new Set([
  'src/data/reports.ts',
  'src/data/benchmarks.json',
]);

function compareVersions(a, b) {
  const pa = a.split(/[.+-]/).map((x) => (x.match(/^\d+$/) ? Number(x) : x));
  const pb = b.split(/[.+-]/).map((x) => (x.match(/^\d+$/) ? Number(x) : x));
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const x = pa[i] ?? 0;
    const y = pb[i] ?? 0;
    if (typeof x === 'number' && typeof y === 'number') {
      if (x !== y) return x < y ? -1 : 1;
    } else if (String(x) !== String(y)) {
      return String(x) < String(y) ? -1 : 1;
    }
  }
  return 0;
}

function loadSnapshot() {
  const pin = JSON.parse(readFileSync(join(SNAPSHOT_DIR, 'pin.json'), 'utf8'));
  for (const [rel, expected] of Object.entries(pin.files)) {
    const actual = createHash('sha256')
      .update(readFileSync(join(SNAPSHOT_DIR, rel), 'utf8'), 'utf8')
      .digest('hex');
    if (actual !== expected) {
      console.error(`snapshot digest mismatch for data/conformance/${rel}`);
      process.exit(1);
    }
  }
  const versions = JSON.parse(readFileSync(join(SNAPSHOT_DIR, 'registry/versions.json'), 'utf8'));
  return { pin, versions };
}

// Package tokens as they appear in prose, longest/most specific first.
// Each entry maps the token to the registry package ids it can refer to.
const TOKENS = [
  ['@moxml/canon', ['canon-ts']],
  ['@moxml/moxml', ['moxml-ts']],
  ['moxml-canon', ['canon-py']],
  ['canon-wasi', ['canon-wasi']],
  ['canon-ruby', ['canon-ruby']],
  ['canon-rs', ['canon-rs']],
  ['canon-py', ['canon-py']],
  ['canon-ts', ['canon-ts']],
  ['canon-c', ['canon-c']],
  ['moxml-ruby', ['moxml-ruby']],
  ['moxml-rs', ['moxml-rs']],
  ['moxml-py', ['moxml-py']],
  ['moxml-ts', ['moxml-ts']],
  ['moxml-c', ['moxml-c']],
  ['leptris', ['leptris-c', 'leptris-rs', 'leptris-ruby', 'leptris-py', 'leptris-ts']],
  ['yeptris', ['yeptris-c', 'yeptris-rs', 'yeptris-ruby', 'yeptris-py', 'yeptris-ts']],
  ['teptris', ['teptris-c', 'teptris-rs', 'teptris-ruby', 'teptris-py', 'teptris-ts']],
  ['reptirs', ['reptirs']],
  ['canon', ['canon-ruby']],
  [
    'moxml',
    ['moxml-ruby', 'moxml-rs', 'moxml-py', 'moxml-ts', 'moxml-c'],
  ],
].map(([token, ids]) => ({ token, ids }));

const TOKEN_RE = TOKENS.map((t) => t.token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
const MENTION_RE = new RegExp(
  `(?<![A-Za-z0-9_@/.-])(${TOKEN_RE})(?![A-Za-z0-9_-])(?:[ \\t]+(?:gem|crate|package|library|runtime))?[ \\t]+v?(\\d+\\.\\d+\\.\\d+(?:\\.\\d+)?)\\b`,
  'gi',
);
const TOKEN_LOOKUP = new Map(TOKENS.map((t) => [t.token.toLowerCase(), t]));

function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'content') continue;
      walk(full, out);
    } else if (entry.isFile() && /\.(ts|astro|vue|js|mjs)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function isGenerated(text) {
  return GENERATED_MARKERS.some((marker) => text.slice(0, 400).includes(marker));
}

function main() {
  const errors = [];
  const { pin, versions } = loadSnapshot();
  const byId = new Map(versions.packages.map((p) => [p.id, p]));

  // 1. VERSIONS must be generated, never hand-maintained.
  const siteTs = readFileSync(join(ROOT, 'src/data/site.ts'), 'utf8');
  if (/export\s+const\s+VERSIONS\s*=/.test(siteTs)) {
    errors.push('src/data/site.ts defines a hand-written VERSIONS object; import it from ./generated/registry');
  }
  if (!/from\s+['"]\.\/generated\/registry['"]/.test(siteTs)) {
    errors.push('src/data/site.ts must import VERSIONS from ./generated/registry');
  }

  // 2. Collect source mentions.
  const currentFor = (tokenInfo) => {
    const values = new Set();
    for (const id of tokenInfo.ids) {
      const pkg = byId.get(id);
      if (!pkg) continue;
      if (pkg.released_version) values.add(pkg.released_version);
      if (pkg.version) values.add(pkg.version);
    }
    return values;
  };
  const allowedCurrent = (tokenInfo, version) => currentFor(tokenInfo).has(version);
  const currentFloor = (tokenInfo) => {
    const values = [...currentFor(tokenInfo)].filter(Boolean);
    if (values.length === 0) return null;
    // All packages sharing a token must be older than the claim for it to be
    // a strictly historical mention.
    return values.reduce((min, v) => (compareVersions(v, min) < 0 ? v : min));
  };

  const claims = existsSync(CLAIMS_PATH)
    ? JSON.parse(readFileSync(CLAIMS_PATH, 'utf8'))
    : { claims: [] };
  const claimKey = (file, token, version) => `${file}\0${token}\0${version}`;
  const claimMap = new Map();
  for (const claim of claims.claims ?? []) {
    const key = claimKey(claim.file, claim.token.toLowerCase(), claim.version);
    if (claimMap.has(key)) {
      errors.push(`duplicate entry in data/version-claims.json: ${claim.file} ${claim.token} ${claim.version}`);
    }
    claimMap.set(key, { ...claim, used: false });
  }

  const mentions = [];
  let scannedFiles = 0;
  for (const full of walk(SRC_DIR)) {
    const rel = relative(ROOT, full).split(sep).join('/');
    if (EXCLUDED_FILES.has(rel)) continue;
    const text = readFileSync(full, 'utf8');
    if (isGenerated(text)) continue;
    scannedFiles += 1;
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      MENTION_RE.lastIndex = 0;
      let match;
      while ((match = MENTION_RE.exec(line))) {
        const token = match[1].toLowerCase();
        const version = match[2];
        const info = TOKEN_LOOKUP.get(token);
        if (!info) continue;
        if (allowedCurrent(info, version)) continue;
        const key = claimKey(rel, token, version);
        const claim = claimMap.get(key);
        const entry = { file: rel, line: i + 1, token, version, claim };
        mentions.push(entry);
        if (claim) claim.used = true;
      }
    }
  }

  for (const m of mentions) {
    if (m.claim) {
      const info = TOKEN_LOOKUP.get(m.token);
      const floor = currentFloor(info);
      if (floor && compareVersions(m.version, floor) >= 0) {
        errors.push(
          `data/version-claims.json: ${m.file} ${m.token} ${m.version} is registered as historical but is not older than the current version (${floor})`,
        );
      }
      continue;
    }
    errors.push(
      `${m.file}:${m.line}: hand-typed version claim "${m.token} ${m.version}" does not match the registry snapshot ` +
        `(${pin.ref.slice(0, 7)}). Use VERSIONS from src/data/generated/registry.ts, update the snapshot, ` +
        'or register a genuinely historical mention in data/version-claims.json with a reason.',
    );
  }
  for (const claim of claimMap.values()) {
    if (!claim.used) {
      errors.push(
        `data/version-claims.json: unused historical claim ${claim.file} ${claim.token} ${claim.version} — remove it`,
      );
    }
  }

  // 3. @moxml/canon must be pinned to the published canon-ts release.
  const pkgJson = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  const canonTs = byId.get('canon-ts');
  const expectedPin = canonTs?.released_version ?? canonTs?.version;
  const declared = pkgJson.dependencies?.['@moxml/canon'];
  if (!declared) {
    errors.push('package.json must pin @moxml/canon (used by the /canon/playground wasm demo)');
  } else if (declared !== expectedPin) {
    errors.push(
      `package.json pins @moxml/canon ${declared}, but the registry snapshot's published canon-ts release is ${expectedPin}; ` +
        'pin the exact published version (no range) and regenerate if the snapshot moved',
    );
  }

  if (errors.length > 0) {
    console.error('Site version staleness check FAILED:');
    for (const error of errors) console.error(`  - ${error}`);
    console.error(`\n${errors.length} problem(s) across ${scannedFiles} scanned source files.`);
    process.exit(1);
  }
  console.log(
    `Site version staleness check passed: ${scannedFiles} source files scanned, ` +
      `${mentions.length} historical mention(s) registered, snapshot ${pin.ref.slice(0, 7)}.`,
  );
}

main();
