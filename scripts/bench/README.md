# Cross-language benchmark harness

Reproducible comparison of the moxml runtimes (Ruby, Python, TypeScript,
Rust) against Nokogiri, lxml, quick-xml and the browser DOMParser on one
deterministic XML workload. The runner writes `src/data/benchmarks.json`,
which renders on [www.moxml.org/benchmarks](/benchmarks).

## Protocol

- **Workloads.** Generated identically by every script from the same code:
  a `<catalog version="1">` of `<record id="r{i}" kind="k{i%3}">` elements,
  each with four `<field name="f{j}" unit="u{j}">value {i}.{j}</field>`
  children.
  - `small`: 250 records — 54,769 bytes.
  - `large`: 12,000 records — 2,716,519 bytes.
  - The runner records each workload's byte length and SHA-256; every engine
    reports its input byte length, and the runner rejects a mismatch.
- **Operations** (measured per workload):
  - `parse` — parse the workload XML into the engine document model.
  - `serialize` — serialize the parsed document back to XML.
  - `xpath` — count nodes matching `//field[@unit="u2"]`.
  - `build` — construct the same document programmatically through the
    engine's builder API.
  - `walk` — document-order traversal reading every element name and direct
    text node, accumulating a checksum.
- **Verification.** Every engine with `walk` / `build` reports
  `{elements, name_chars, text_chars}` checksums; the runner checks them
  against the expected tree (`1 + 5·records` elements, 1,251 / 60,001
  elements) and rejects any mismatch. `xpath` must return one match per
  record. This guards against an engine doing less work than advertised.
- **Interleaving.** `run.mjs` runs every engine in round-robin for `--rounds`
  rounds (default 11). Each round invokes each engine once with `--reps 1
  --warmup 1`, so all engines are sampled in the same thermal window and every
  engine contributes one sample per round.
- **Clock.** Process CPU time where available: Ruby
  `CLOCK_PROCESS_CPUTIME_ID`; Python `time.process_time()`; Node
  `process.cpuUsage()`; Rust `CLOCK_PROCESS_CPUTIME_ID`. The browser has no
  CPU-time clock, so the browser DOMParser row uses `performance.now()` wall
  time (marked `"clock": "wall"` in the JSON). Warmup runs are discarded; Ruby
  and Python start GC before each sample; Node runs with `--expose-gc` when
  invoked through the runner.
- **Aggregation.** `p50` is the median across rounds; `p99` is nearest-rank
  (`sorted[ceil(0.99·n) - 1]`, which is the maximum for 11 samples). All
  numbers are microseconds per operation.
- **Load gate.** The runner refuses to measure when the 1-minute load average
  exceeds half the CPU count. `BENCH_FORCE=1` overrides for smoke runs and
  marks the numbers as not publishable.
- **Memory.** `memory.peak_rss_bytes` is the process peak RSS
  (`ru_maxrss` / Node `maxRSS`) of a separate invocation that parses the large
  workload once. It includes the runtime and the engine's shared-library
  footprint, so compare engines within a runtime rather than absolute bytes.
  The browser row is not measured (`memory: null`).

## Reproducing each row

Prerequisites are the runtime itself plus the library being measured.

| Row | Prerequisites | Command |
| --- | --- | --- |
| `moxml-ruby` | Ruby, `gem install moxml` (leptris adapter), `nokogiri` | `ruby scripts/bench/moxml_ruby.rb` |
| `nokogiri` | Ruby, `gem install nokogiri` | `ruby scripts/bench/nokogiri.rb` |
| `moxml-py` | Python, `moxml` wheel installed (`import moxml` works) | `python3 scripts/bench/moxml_py.py` |
| `lxml` | Python, `pip install lxml` | `python3 scripts/bench/lxml_bench.py` |
| `moxml-ts` | Node ≥ 22, `@moxml/moxml` (pinned in `node_deps/`) | `npm --prefix scripts/bench/node_deps ci` then `node --expose-gc scripts/bench/moxml_ts.mjs` |
| `browser-domparser` | `pip install playwright && playwright install chromium` | `python3 scripts/bench/browser_domparser.py` |
| `moxml-rs` | Rust toolchain (crate `moxml = "=0.1.19"`) | `cargo build --release --manifest-path scripts/bench/rust/Cargo.toml` then `scripts/bench/rust/target/release/bench --engine moxml` |
| `quick-xml` | Rust toolchain (crate `quick-xml = "=0.36.2"`) | `scripts/bench/rust/target/release/bench --engine quick-xml` |

Every runtime script accepts `--reps N` (default 9), `--warmup N` (default 2),
`--mode bench|memory`, and `--print-workload small|large` (prints the exact
input XML, useful for verifying the generator stays byte-identical across
languages).

The moxml-py row requires an installed `moxml` package (for example
`python3 -m venv --system-site-packages /tmp/moxml-py-site && ...` or
`pip install moxml`). If `import moxml` fails, the runner skips the row and
lists it under `not_measured` with the import error.

### Running everything

```bash
# Install the pinned Node dependency used by moxml_ts.mjs
npm --prefix scripts/bench/node_deps ci

# Run all available engines, interleaved, and write src/data/benchmarks.json
node scripts/bench/run.mjs

# Subset / smoke run
node scripts/bench/run.mjs --only moxml-ruby,nokogiri --rounds 3 --out /tmp/bench.json
```

The runner builds the Rust binary (`cargo build --release --offline`, falling
back to a networked build) when a Rust row is selected, probes each engine in
memory mode first (missing dependencies move to `not_measured` instead of
failing the run), then runs the rounds and validates the checksums.

## Output schema (`moxml-bench/1`)

`src/data/benchmarks.json`:

- `schema`, `generated_at`, `protocol`, `environment` (OS, CPU, memory,
  toolchain versions, site commit)
- `workloads.{small,large}` — records, fields per record, bytes, sha256
- `operations.{parse,serialize,xpath,build,walk}` — label and description
- `engines[]` — id, family (`moxml` / `baseline`), language, runtime,
  library (`name`, `version`, `detail`, `source`), clock (`cpu` / `wall`),
  `results.{workload}.{op}` (`p50_us`, `p99_us`, `n`), `memory`, `checks`,
  `unsupported` (operation → reason), `notes`
- `not_measured[]` — engine id and reason for engines that could not run

Per-runtime scripts print the same schema with a single engine's `samples`
(arrays of µs per repetition), `workloads`, `checks`, `unsupported`, and
`memory`; the runner aggregates them.

## Known limitations (read before quoting numbers)

- **quick-xml is a streaming pull parser**, not a DOM. It has no XPath and no
  tree to walk. `parse` is a full event-stream pass (no tree built),
  `serialize` is a `Reader`→`Writer` round-trip, `build` is `Writer` event
  emission, and `xpath` / `walk` are reported as unsupported. Its `parse`
  number is therefore not comparable to DOM parsers — it does strictly less
  work.
- **moxml-py 0.1.4 exposes no XPath entry point** — `xpath` is reported as
  unsupported rather than approximated with a different operation.
- **moxml-rs** uses the crate's reference parser/serializer (`moxml 0.1.19`)
  with the leptris XPath engine; the Ruby runtime uses the leptris adapter.
- **Browser DOMParser** is measured in Playwright's headless Chromium
  (version recorded in the JSON) with a wall clock; it has no memory
  measurement.
- **Memory** is a whole-process peak RSS, not an allocation delta.
- `serialize` output lengths differ across engines (XML declaration
  retention, empty-element form); the harness records the length but does not
  require equal bytes, because serialization shapes are engine-defined.
- Numbers are machine-specific. Quote them with the environment block.
