---
title: "canon: one contract, four runtimes"
description: "canon now ships from one repository per runtime — canon (Ruby), canon-rs (Rust), canon-py (Python) and canon-ts (TypeScript/WASM) — pinned to each other through the shared conformance corpus."
pubDate: 2026-12-25
author: the moxml team
tags:
  - release
  - canon
  - rust
  - python
  - typescript
---

The canon contract — canonical forms, canonical SHA-256 digests and
canonical-equivalence comparison with structured differences — now lives in
one repository per runtime language:

| runtime | repository | distribution |
| --- | --- | --- |
| Ruby | [moxml/canon](https://github.com/moxml/canon) | `gem install canon` |
| Rust | [moxml/canon-rs](https://github.com/moxml/canon-rs) | `cargo add canon-rs` |
| Python | [moxml/canon-py](https://github.com/moxml/canon-py) | PyO3 wheels over canon-rs |
| TypeScript / WASM | [moxml/canon-ts](https://github.com/moxml/canon-ts) | npm package over the canon-rs wasm bundle |

The Ruby gem is the contract. The Rust crate is the one implementation the
other runtimes bind to — and all four are pinned to each other through the
shared conformance corpus: the **released** gem re-derives every corpus row
on every canon-rs CI run, and canon-rs main reproduces the same corpus from
the gem's main. A canonical-form change on either side lands as a red run
in both repositories, never as a silent divergence.

## The Rust runtime: canon-rs

```rust
use canon_rs::{canonical_form, canonical_digest, equivalent_with_profile, Profile, Format};

assert_eq!(canonical_form(Format::Xml, r#"<r b="2" a="1"/>"#)?, r#"<r a="1" b="2"></r>"#);
assert_eq!(canonical_form(Format::Json, r#"{ "b": 2, "a": 1 }"#)?, r#"{"a":1,"b":2}"#);
assert!(equivalent_with_profile(Format::Xml, "<r><a/></r>", "<r><a></a></r>", Profile::Default)?);
```

- **Formats**: XML (Inclusive C14N 1.1), JSON (RFC 8785 JCS and Ruby's
  sorted formatter), YAML (Psych-byte canonical forms), HTML (the WHATWG
  engine parse), and plain-text `string` comparison.
- **Comparison**: the gem's named profiles (`default`, `strict`, `rendered`,
  `spec_friendly`, `content_only`, `html4`, `html5`) plus per-dimension
  match options and named `ProfileDefinition`s, returning structured
  `Difference`s with the gem's snake_case codes.
- **Self-contained builds**: the `vendored` feature compiles the leptris and
  yeptris engines from their bundled sources with nothing but a C compiler
  — no system libraries, no library paths.
- **WebAssembly**: the `wasm` feature exposes the contract as a
  wasm-bindgen module; every GitHub release carries it as
  `canon-wasm-<version>.tgz`.
- **Releases** go through crates.io Trusted Publishing on a `v<version>`
  GitHub release.

## The Python runtime: canon-py

[canon-py](https://github.com/moxml/canon-py) is PyO3 bindings over
canon-rs, with the engines compiled into abi3 (Python 3.10+) wheels across
the 14-platform wheel matrix:

```python
import canon

canon.canonical_form("xml", '<r b="2" a="1"/>')        # <r a="1" b="2"></r>
canon.canonical_digest("json", '{"a": 1}')             # sha256 of the JCS form
canon.equivalent("json", '{"a":1,"b":2}', '{"b":2,"a":1}')

result = canon.diff("json", '{"outer":{"inner":1}}', '{"outer":{"inner":2}}')
result.equivalent                                      # False
result.differences[0].path, result.differences[0].code # "outer.inner", "unequal_primitives"
```

Every profile, the structured differences, `canonical_bytes`, and the Ruby
`Canon.format` parity functions (`ruby_canonical_form`,
`ruby_canonical_digest`) are bound; refusals raise `ValueError`. The test
suite drives every row of the conformance corpus through the bindings, and
a corpus-drift job compares the vendored snapshot against canon-rs main.

## The TypeScript runtime: canon-ts

[canon-ts](https://github.com/moxml/canon-ts) is a typed binding over the
canon-rs WebAssembly bundle, shipped in the npm tarball — in Node and in
the browser:

```ts
import { canonicalForm, equivalent, diff, CanonError } from "canon-ts";

await canonicalForm("xml", '<r b="2" a="1"/>');   // <r a="1" b="2"></r>
await canonicalForm("json", '{ "b": 2, "a": 1 }'); // {"a":1,"b":2}
await equivalent("html", "<p>a</p>", "<p>a</p>");

const result = await diff("json", '{"a":1}', '{"a":2}');
result.differences[0].code;                        // "unequal_primitives"
result.normativeDifferences();
```

The bundle carries the leptris engine (XML, HTML) and the Rust JSON
implementation, and refuses YAML explicitly — the YAML engine has no
freestanding wasm build yet. Every refusal is a `CanonError`; `init()`
picks up the vendored wasm automatically in Node.

## Upgrading

- **Ruby**: `gem install canon` — the 0.3.140 line is unchanged; the Rust
  port now lives in its own repository.
- **Rust**: `cargo add canon-rs` — depend on the crate directly instead of
  the `canon-rs` path inside the gem repository.
- **Python / TypeScript**: follow the new repositories —
  [canon-py](https://github.com/moxml/canon-py) and
  [canon-ts](https://github.com/moxml/canon-ts). The package releases follow
  the canon-rs `v0.1.3` release that carries the wasm bundle and the
  vendored-engine build.
