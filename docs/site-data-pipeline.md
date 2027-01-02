# Site data pipeline: versions, parity, conformance matrix and standards horizon

The site never fetches `moxml/conformance` during a build and never types
current version numbers into pages. It renders a **pinned snapshot** of the
conformance repository's registries and corpus index, and CI fails when the
snapshot, the generated output or a hand-typed version claim drifts.

## Sources

The upstream single sources of truth live in
[`moxml/conformance`](https://github.com/moxml/conformance):

| Upstream artifact | Issue | Used for |
| --- | --- | --- |
| `registry/versions.json` | moxml/conformance#3 | `/docs/versions`, `VERSIONS`, pins, corpus pin |
| `dist/parity-matrix.json` | moxml/conformance#3 | `/docs/canon/parity` |
| `corpus.json` | moxml/conformance#1/#2 | `/docs/conformance/matrix` |
| `registry/standards-horizon.json` | moxml/conformance#4 | `/docs/standards-horizon` |
| `registry/standards-horizon.coverage.json` | moxml/conformance#4 | coverage, case counts, deadlines |
| `dist/pins.json` | moxml/conformance#3 | dependency-pin snippets on `/docs/versions` |

The snapshot lives in `data/conformance/` with the same relative paths, plus
`data/conformance/pin.json`, which records the upstream commit SHA, the
registry date and the SHA-256 digest of every snapshot file.

## Refresh and regenerate

1. Land the upstream change in `moxml/conformance` (for releases: run
   `tools/update_registry_releases.py --write` and update the source version
   manifests as documented in
   [`docs/registry.md`](https://github.com/moxml/conformance/blob/main/docs/registry.md)).
2. Refresh the snapshot at that commit:

   ```sh
   node scripts/sync-conformance-snapshot.mjs --ref <moxml/conformance commit>
   # offline, from a local checkout:
   node scripts/sync-conformance-snapshot.mjs --ref <commit> --from-git ../conformance
   ```

3. Regenerate the data modules and pages:

   ```sh
   npm run generate:site
   ```

4. Verify and commit the snapshot plus the regenerated files together:

   ```sh
   npm run check:generated
   npm test
   npm run check
   npm run build
   npm run check:conformance
   ```

## Generated outputs

`scripts/generate-site.mjs` is a pure function of the snapshot (no network, no
wall-clock timestamp):

- `src/data/generated/registry.ts` — `CONFORMANCE_PIN`, `REGISTRY_PACKAGES`,
  `REGISTRY_PINS`, `CORPUS_PIN` and `VERSIONS` (`gem`, `rs`, `ts`, `py`,
  `canon`, `canonRs`, `canonPy`, `canonTs`, `updated`). `VERSIONS.<runtime>`
  is the registry's published version (`released_version ?? version`).
- `src/data/generated/parity.ts` — runtime versions, operations, options,
  summary counts and gaps.
- `src/data/generated/conformance-matrix.ts` — vector families, case/hazard
  counts, operation rollup and the standards covering each family.
- `src/data/generated/horizon.ts` — standards entries, deadlines, review
  metadata and coverage gaps.
- `src/pages/docs/versions.astro`
- `src/pages/docs/canon/parity.astro`
- `src/pages/docs/conformance/matrix.astro`
- `src/pages/docs/standards-horizon.astro`

**Do not edit these files by hand.** Edit the snapshot (or upstream) and
re-run the generator. `scripts/generate-site.mjs --check` regenerates in
memory and fails if any byte differs, and it verifies every snapshot file
against `data/conformance/pin.json` before writing.

## Hand-typed version claims

Hand-written pages and data files still mention historical versions in prose
("shipped in canon 0.3.156", "first released in moxml-rs 0.1.28"). Those are
governed by `scripts/check-site-versions.mjs`:

- `src/data/site.ts` must import `VERSIONS` from `./generated/registry` and
  must not declare a `VERSIONS` object.
- Every `<package> <semver>` mention in `src/` (excluding generated files,
  `src/data/reports.ts`, `src/data/benchmarks.json` and blog content) must
  equal the package's current registry version, or be listed in
  `data/version-claims.json` with the token, version, file and a reason.
- Register entries must still occur in the named file and must be strictly
  older than the current version (an entry that becomes current or disappears
  fails, so the register cannot rot).
- `package.json` must pin `@moxml/canon` to the exact published `canon-ts`
  release in the snapshot (used by `/canon/playground`).

When a registry version changes, `npm run check:generated` lists every stale
mention. Either replace a current claim with the generated `VERSIONS` value or,
if the sentence is genuinely historical, add it to `data/version-claims.json`.

## CI

`.github/workflows/ci.yml` runs `npm run check:generated` after `npm ci`
(before lint, typecheck, tests and build). It fails when:

- a snapshot file's digest differs from `pin.json`;
- any generated file or generated page differs from fresh generator output;
- a hand-typed version claim disagrees with the registry or the claims
  register is stale; or
- the `@moxml/canon` package pin does not match the published canon-ts release.

## Field-board links

The generated pages link the canon field board and its evidence lanes
(`canon#541` quiet-host regeneration and performance gate, `canon#542`
multi-format and OSS competitor rows) together with the canon conformance
matrix and this site's conformance matrix, so the performance/competitor
evidence and the manifest-backed coverage stay one click apart.
