#!/usr/bin/env node
// sync-conformance-snapshot.mjs — refresh the pinned moxml/conformance snapshot
// that scripts/generate-site.mjs reads.
//
// The site never reads moxml/conformance at build time: it reads the committed
// snapshot under data/conformance/ and the pin manifest in
// data/conformance/pin.json. This script rewrites both from one upstream commit
// so a registry / parity / horizon / corpus update is a reviewable, one-command
// change.
//
// Usage:
//   node scripts/sync-conformance-snapshot.mjs --ref <commit>
//       Fetch the artifacts from raw.githubusercontent.com at <commit>.
//   node scripts/sync-conformance-snapshot.mjs --ref <commit> --from-git <checkout>
//       Read the artifacts from a local moxml/conformance git checkout
//       (offline; `git show <commit>:<path>`).
//
// After syncing, run `npm run generate:site` and commit both the snapshot and
// the regenerated files. CI runs `npm run check:generated` and fails when the
// snapshot, the pin digests or the generated output disagree.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SNAPSHOT_DIR = join(ROOT, 'data/conformance');
const SNAPSHOT_FILES = [
  'corpus.json',
  'dist/parity-matrix.json',
  'dist/pins.json',
  'registry/standards-horizon.coverage.json',
  'registry/standards-horizon.json',
  'registry/versions.json',
];
const REPO = 'moxml/conformance';
const RAW_BASE = `https://raw.githubusercontent.com/${REPO}`;

function usage() {
  console.log(`Usage:
  node scripts/sync-conformance-snapshot.mjs --ref <commit> [--from-git <checkout>]`);
}

function parseArgs(argv) {
  const args = { ref: null, fromGit: null };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--ref') args.ref = argv[++i];
    else if (arg === '--from-git') args.fromGit = argv[++i];
    else if (arg === '-h' || arg === '--help') {
      usage();
      process.exit(0);
    } else {
      console.error(`sync-conformance-snapshot: unknown argument: ${arg}`);
      usage();
      process.exit(2);
    }
  }
  if (!args.ref) {
    console.error('sync-conformance-snapshot: --ref <commit> is required');
    usage();
    process.exit(2);
  }
  if (!/^[0-9a-f]{7,40}$/.test(args.ref)) {
    console.error(`sync-conformance-snapshot: --ref must be a commit SHA, got: ${args.ref}`);
    process.exit(2);
  }
  return args;
}

async function readUpstream(path, args) {
  if (args.fromGit) {
    const full = execFileSync(
      'git',
      ['-C', resolve(args.fromGit), 'rev-parse', args.ref],
      { encoding: 'utf8' },
    ).trim();
    if (!/^[0-9a-f]{40}$/.test(full)) {
      throw new Error(`could not resolve ${args.ref} in ${args.fromGit}`);
    }
    const body = execFileSync(
      'git',
      ['-C', resolve(args.fromGit), 'show', `${full}:${path}`],
      { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
    );
    return { body, fullRef: full };
  }
  const response = await fetch(`${RAW_BASE}/${args.ref}/${path}`);
  if (!response.ok) {
    throw new Error(`${path} at ${args.ref}: HTTP ${response.status}`);
  }
  return { body: await response.text(), fullRef: null };
}

function sha256(text) {
  return createHash('sha256').update(text, 'utf8').digest('hex');
}

const args = parseArgs(process.argv.slice(2));
let fullRef = null;
const files = {};
for (const rel of SNAPSHOT_FILES) {
  const { body, fullRef: gitRef } = await readUpstream(rel, args);
  if (gitRef) fullRef = gitRef;
  const target = join(SNAPSHOT_DIR, rel);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, body, 'utf8');
  files[rel] = sha256(body);
  console.log(`wrote data/conformance/${rel} (${Buffer.byteLength(body, 'utf8')} bytes)`);
}

const versions = JSON.parse(
  (await import('node:fs')).readFileSync(join(SNAPSHOT_DIR, 'registry/versions.json'), 'utf8'),
);
const pin = {
  schema: 'moxml-site-conformance-pin/1',
  repo: REPO,
  ref: fullRef ?? args.ref,
  registry_updated: versions.updated,
  source: `https://github.com/${REPO}/tree/${fullRef ?? args.ref}`,
  note:
    'Pinned moxml/conformance artifacts read by scripts/generate-site.mjs. ' +
    'Refresh with scripts/sync-conformance-snapshot.mjs and regenerate with npm run generate:site.',
  files,
};
writeFileSync(
  join(SNAPSHOT_DIR, 'pin.json'),
  `${JSON.stringify(pin, null, 2)}\n`,
  'utf8',
);
console.log(`wrote data/conformance/pin.json (ref ${pin.ref})`);
