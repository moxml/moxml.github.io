---
title: "The moxml engine family: one model in Rust, TypeScript, Python and Ruby"
description: "moxml-rs 0.1.10–0.1.18, @moxml/moxml 0.1.9–0.1.14, moxml 0.1.0–0.1.4 on PyPI and moxml 0.6.71–0.6.72 in Ruby: canonical XML and the canonical digest, the leptris engine backend, the engine family as a native dependency in every runtime, full moxml-ruby facade parity in Rust, and a worker-Ractor-safe gem."
pubDate: 2026-12-25
author: the moxml team
tags:
  - release
  - engines
  - rust
  - typescript
  - python
  - ruby
---

One model, four runtimes, one week. Between 19 and 25 December the Rust
crate, the TypeScript package, the Python package and the Ruby gem each
shipped the part of the moxml program they were missing, and across the four
it is a single story: the model stopped being something only Ruby implements.
If you work across more than one runtime, you can now pin the same engine
family and expect the same model on each side.

| runtime | span | what the window added |
| --- | --- | --- |
| Rust — `moxml` | 0.1.10 → 0.1.18 | canonical XML and the canonical digest, the leptris engine backend, the engine family as a native dependency, full moxml-ruby facade parity |
| TypeScript — `@moxml/moxml` | 0.1.9 → 0.1.14 | the canonicalization faces, the engine family, the source-span bundle, the entity-expansion budget |
| Python — `moxml` | 0.1.0 → 0.1.4 | the runtime on PyPI, then a 14-platform wheel matrix |
| Ruby — `moxml` | 0.6.71 → 0.6.72 | worker-Ractor safety, lazy optional engines, the recover contract, the Nokogiri surface |

The three model faces the Rust crate grew in the same window — HTML on the
same arena as XML, structural XSD validation and source byte spans — have
their own note: [moxml-rs grows a face](/blog/2026-12-21-moxml-rs-grows-a-face).
This one follows the runtimes.

## Canonical XML and the canonical digest

`moxml-rs` 0.1.10 is where the Rust crate stopped being a model-only tier.
`moxml::c14n` carries inclusive Canonical XML 1.0 and 1.1 serialization —
namespace and attribute ordering per the spec, whitespace handling, a comments
toggle, processing instructions and the document-level prolog and epilog nodes
— and the lowercase SHA-256 digest of that canonical form, matched to Ruby's
`Canon.digest_xml`.

```rust
use moxml::c14n::{canonical_digest_xml, canonicalize_xml, CanonicalizeOptions};

let opts = CanonicalizeOptions::default();
canonicalize_xml(b"<r b=\"2\" a=\"1\"/>", &opts)?;
// => "<r a=\"1\" b=\"2\"></r>"

canonical_digest_xml(b"<r b=\"2\" a=\"1\"/>", &opts)?;
// => "c26e858d13007de4510422bd23a80bd7fd6bababd661a242586896ab2fae7023"
```

The same faces exist on a parsed document as `Document::canonicalize`,
`canonicalize_with`, `canonical_digest` and `canonical_digest_with`, and on
the wasm `DocumentFace` as `canonicalize` and `canonical_digest` plus the
one-crossing `canonicalize_xml` / `canonical_digest_xml` helpers. Exclusive
C14N 1.0 follows in 0.1.15, rendering only visibly-utilized namespaces with
the optional inclusive prefix list (`#default` included).

Two things make that digest a contract rather than a coincidence. The vendored
`c14n` conformance family is pinned inside the crate (`tests/c14n.rs`,
`tests/conformance.rs`) alongside the Ruby moxml and canon vectors — the same
canonicalization rows the whole program runs. And the digest is deliberately
plain: a SHA-256 of the canonical form with no encoding prefix and no algorithm
tag, so a digest computed in one runtime can be checked against a digest
computed in another with nothing but string equality.

The TypeScript package bound the same faces the same day: `@moxml/moxml` 0.1.9
exposes them as `canonicalizeXml(xml, withComments?)` and
`canonicalDigestXml(xml, withComments?)`, and its conformance suite answers the
c14n family through both the engine tier and the model tier. The Python runtime
shipped with the same pair as free functions and document methods.

The npm name moved twice inside this window, and it is worth recording why.
0.1.9 dropped the scope for the bare `moxml` name after the move to the moxml
organization; 0.1.11 published as the scoped `@moxml/moxml` again, because
npm's name-similarity policy rejected the bare name. Install is
`npm install @moxml/moxml`, and the earlier `@lutaml/moxml` package stops at
0.1.8.

## The leptris engine backend

0.1.11 gave the crate a second engine. `moxml::document::LeptrisEngine`
implements the `Engine` trait over libleptris through the `leptris` crate,
parsing through libleptris's own DOM — parse options, node kinds, namespaces,
the attribute snapshot, mixed children, document-level prolog and epilog nodes,
the DOCTYPE and depth policies — and serializing by building a libleptris
document from the arena.

```rust
use moxml::document::{Engine, LeptrisEngine, ParserPolicy};

let doc = LeptrisEngine.parse(b"<r><a>1</a></r>", &ParserPolicy::default())?;
```

The backend is pinned to the reference engine by its own parity suite,
`tests/leptris_engine.rs`: `element_rows` must match `ReferenceEngine` over the
vendored `data-plane-rows.json` dataset, with further namespace, CDATA,
comment and processing-instruction, DOCTYPE, depth and serialize-option rows,
run on Linux and macOS in CI. At 0.1.11 the backend sat behind the
`leptris-engine` cargo feature and needed libleptris at link time
(`LEPTRIS_LIB_PATH` or a system install), and `ReferenceEngine` stayed the
default until the remaining parity items landed: error-taxonomy
classification, the reject-DOCTYPE and entity-cap knobs through the `leptris`
crate, prolog comment writers, and the greater-than-255-attribute count wrap.

That is the shape the program keeps. A face lands behind a feature, a parity
suite argues about it row by row, and only then does the default move.

## The engine family in every runtime

0.1.16 is where the engines stopped being optional. Native builds now depend
on **leptris-rs** 1.10.6 (vendored), **yeptris-rs** 0.6.113 (vendored) and
**teptris-rs** 0.4.4 unconditionally; `moxml::leptris`, `moxml::yeptris` and
`moxml::teptris` re-export the three engine crates intact; `moxml::json` and
`moxml::yaml` delegate to yeptris-rs and `moxml::toml` to teptris-rs; and
`LeptrisEngine` with the HTML and XHTML faces are available on native targets
with no feature gate at all, the legacy `leptris-engine` feature name still
accepted.

```rust
let json = moxml::json::parse(r#"{"a": 1}"#)?;
let yaml = moxml::yaml::parse("a: 1\n")?;
```

`@moxml/moxml` 0.1.13 mirrors it in TypeScript. The package depends on and
exposes `leptris-ts` (npm `leptris`), `yeptris-ts` (npm `yeptris`) and
`teptris-ts` (npm `teptris`), with format helpers over the delegates.

```ts
import {
  parseJson, serializeJson,
  parseYaml, parseYamlAll, serializeYaml,
  parseToml, serializeToml,
} from "@moxml/moxml";
```

Python rides the model releases rather than the engines: `moxml` 0.1.1 builds
against moxml-rs 0.1.11 and 0.1.2 against 0.1.12, and the wheels keep the
pure-Rust reference engine so they need no libleptris. That is a packaging
decision, not a gap — a `pip install moxml` that works everywhere is worth
more than one that needs a system engine.

## Full moxml-ruby facade parity

0.1.18 closes the arc: the Rust crate now carries the whole moxml-ruby facade,
which means the same surface with the same committed answers behind it.

- **Document metadata** — declaration, DOCTYPE, base URI, parse diagnostics,
  and parse configuration with entity modes (`EntityMode::{Expand, Keep,
  Disabled}`), custom entities, `allow_doctype` and recovery diagnostics.
- **DOM mutation and fragments** — `append_child`, `insert_before` /
  `insert_after`, `replace_node`, `remove_node`, `set_content`,
  `set_node_name`, the attribute and namespace helpers, `parse_fragment` and
  `append_fragment`.
- **A fluent builder** — `builder::Builder`, in document and fragment modes.
- **Canonicalization algorithms and subsets** — inclusive and exclusive, plus
  node-set subsets through `canonicalize_subset`,
  `canonicalize_subset_nodes` and `canonicalize_node`.
- **XPath 1.0 and CSS** — `xpath::evaluate`, `evaluate_from`,
  `evaluate_with_variables`, and the CSS-selector-to-XPath translator (`css`,
  `at_css`).
- **SAX and streaming** — `sax::Handler`, the pull `Reader`, `iterparse`,
  `Materializer`, `Plan` and `StructPlan`.
- **Schemas and transforms** — RELAX NG (`relaxng::Schema`), XSLT
  (`xslt::Stylesheet`) and native XSD validation.
- **XML Signature** — the W3C xmldsig-core model with sign and verify (RSA,
  HMAC, ECDSA, DSA; enveloped-signature and base64 transforms).
- **HTML fragments** and reference serialization.

```rust
use std::collections::HashMap;
use moxml::builder::Builder;
use moxml::xpath::evaluate;

let mut b = Builder::new();
b.element("record", &[("id", "1042")], |b| {
    b.element("name", &[], |b| b.text("Ada"))?;
    Ok(())
})?;
let doc = b.into_document()?;

let found = evaluate(&doc, "//record[@id='1042']/name", &HashMap::new())?;
println!("{}", found.to_string_value()); // => Ada
```

The parity surface is pinned by `tests/ruby_parity.rs`, which is the whole
point: parity is a test that runs, not an adjective in a README.

## Ractor-safe Ruby

The Ruby half of the window is about concurrency. moxml 0.6.71 makes the
runtime safe to drive from worker Ractors along a two-store rule — global
read-only content is shared, per-Ractor state lives in a per-Ractor context.

- **Global read-only content** — constants and tables are made shareable at
  load; install-invariant probe verdicts, capabilities and node maps are
  computed once on the main Ractor and published as shareable values.
- **Per-Ractor state** — configuration snapshots, attachment registries, and
  the entity registry's default and deprecation state stay per Ractor.
- **The adapter boundary** — `:leptris` and `:rexml` are the worker-safe
  adapters. A worker that selects `:nokogiri`, `:libxml` or `:oga` raises
  `Moxml::AdapterError` with the remedy instead of failing inside the C
  extension.

```ruby
require "moxml"

worker = Ractor.new do
  ctx = Moxml.new(:leptris)            # :leptris and :rexml are worker-safe
  doc = ctx.parse('<record id="1042"><name>Ada</name></record>')
  [doc.at_xpath("//record/name").text, Moxml::C14n.canonicalize(doc)]
end

worker.value
# => ["Ada", "<record id=\"1042\"><name>Ada</name></record>"]
```

canon 0.3.140 carries the same split one layer up: the character maps, the
comparison and configuration tables and the formatter list are published
read-only, while the caches, the Rebaseliner's state and the config stay per
Ractor, so the comparison API and the diff formatters answer identically in a
worker.

## Nokogiri parity and the recover contract

moxml 0.6.72, one day later, closes the 0.6.71 regression window and finishes
the Nokogiri-parity pass.

`require "moxml"` no longer reaches the adapters or the optional yeptris
engine: the require-time preload resolves the library's pure-Ruby global
content, `Adapter.load` still resolves an adapter's own namespace on the main
Ractor, and yeptris is loaded only when entity data is first read.

The leptris recover contract is restored. A bare `&` in text is preserved
again in both strict and recover modes, and content after the root element is
refused in recover mode with the reason on `parse_errors` while strict mode
still raises. CDATA sections, comments, processing instructions and
declarations are untouched by the ampersand pass.

The Nokogiri surface grows `prepend_child`, `unlink`, `create_text_node` and
`inner_html` / `inner_html=`. A fragment `Builder#to_xml` self-closes empty
elements by default (`<br/>`), which keeps HTML reparsers from reading `</br>`
as a second `<br>`; and a leading `.//` on a document, a wildcard attribute
XPath, `text=` and a blank `default_namespace` now behave like Nokogiri.

```ruby
doc = Moxml.new(:leptris).parse("<r>a & b</r>", strict: false)
doc.root.text  # => "a & b"
```

0.6.72 also chases one heap corruption to its root. Ruby 3.3 and 3.4 re-prepare
a `Regexp` body per string encoding and corrupt the heap when concurrent
Ractors share one object, so every Moxml regex call site now routes its pattern
through `Moxml::RactorLocal.regexp`: each worker matches its own copy while the
main Ractor keeps the shared literal. Worker serialization builds US-ASCII and
ISO-8859-1 without the transcoder, and other target encodings raise a named
error rather than racing Ruby 3.3's encoding table.

## The honest numbers

The Ruby releases carry the benchmark ledger rather than a claim. On 0.6.72,
against raw Nokogiri on the same document — CPU-time medians of an interleaved
A/B run, nine repetitions, Ruby 3.3.14 — `parse` measures 4.87x, `serialize`
2.66x, attribute-pair listing 7.74x and an XPath `//field` count 1.86x. The
cold `walk+read` row (0.22x) and the cold `children` recursion row (0.26x) are
tracked below parity and paused on the wrapper-mint floor (leptris-ruby#527),
with the gaps written down in `benchmark/README.md` rather than rounded away.

## What pins the four together

None of this is a convention among four ports. The conformance dataset
(schema 5) — 177 cases across seven families — is run row for row by every
runtime, and 0.1.14 is the release where the Rust tier began running all seven
families, adding the `serialization` and `xsd_structural` runners. That is the
dataset behind the [conformance guide](/docs/conformance), and it is the reason
a canonical digest computed in Rust can be compared with one computed in Ruby
and mean something.

## Where to read the releases

- Rust: [moxml-rs releases](https://github.com/moxml/moxml-rs/releases) ·
  [compare v0.1.10...v0.1.18](https://github.com/moxml/moxml-rs/compare/v0.1.10...v0.1.18)
- TypeScript: [moxml-ts releases](https://github.com/moxml/moxml-ts/releases) ·
  [compare v0.1.8...v0.1.14](https://github.com/moxml/moxml-ts/compare/v0.1.8...v0.1.14)
- Python: [moxml-py releases](https://github.com/moxml/moxml-py/releases) ·
  [compare v0.1.0...v0.1.4](https://github.com/moxml/moxml-py/compare/v0.1.0...v0.1.4)
- Ruby: [moxml-ruby releases](https://github.com/moxml/moxml-ruby/releases) ·
  [compare v0.6.70...v0.6.72](https://github.com/moxml/moxml-ruby/compare/v0.6.70...v0.6.72)
- The runtime guides: [Rust](/docs/rust), [TypeScript](/docs/typescript),
  [Python](/docs/python), [Ruby](/docs/ruby); the
  [engines](/docs/engines) and [conformance](/docs/conformance) guides.
- The [changelog](/changelog) carries the headline per runtime.
