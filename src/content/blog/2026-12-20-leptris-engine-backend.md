---
title: "A native leptris engine backend for moxml-rs"
description: "moxml-rs 0.1.11 adds LeptrisEngine behind the leptris-engine feature — the first native Rust binding over libleptris, pinned against the reference engine."
pubDate: 2026-12-20
author: the moxml team
tags:
  - release
  - leptris
  - rust
  - python
  - typescript
---

The engine family gets its first native Rust binding. moxml-rs 0.1.11 adds `LeptrisEngine`, an `Engine` implementation over libleptris, behind the `leptris-engine` cargo feature.

## What it is

`LeptrisEngine` parses through libleptris's DOM and serializes by building a libleptris document from the arena. The bridge covers the parts that make an engine swap safe:

- parse options and node kinds
- namespaces and the attribute snapshot
- mixed children
- document-level prolog and epilog nodes
- DOCTYPE and depth policies
- serialization options and built-document serialization

```rust
use moxml::document::{Document, Engine, LeptrisEngine};

let engine = LeptrisEngine::new();
let doc = engine.parse("<note><to>Ada</to></note>")?;
println!("{}", doc.to_xml());
```

## Additive, not a switch

`ReferenceEngine` remains the default while the remaining parity items land. `LeptrisEngine` is pinned against it by `tests/leptris_engine.rs`: element rows over the vendored data-plane dataset, namespace/CDATA/comment/PI samples, DOCTYPE and depth policies, serialize options and built-document serialization.

The feature links libleptris at build time — set `LEPTRIS_LIB_PATH` or install libleptris system-wide.

> **Why it matters:** Rust services that already depend on libleptris can stay on one engine family and still get the moxml document model, without carrying a second parser.

## Enable it

```bash
cargo add moxml --features leptris-engine
```

## Under the hood

Upstream, the native safe faces shipped in leptris-rs 1.11.0, and the engine's reject-DOCTYPE flag, configurable entity-expansion cap, prolog comment writer and document children chain are fixed in libleptris 1.10.5 (leptris/leptris#2386, #2387, #2388). The >255-attribute wrap is leptris/leptris#2394.

## Also in this release

- **moxml-py 0.1.1** — the Python wheels (abi3, cp310+) rebuild against moxml-rs 0.1.11.
- **moxml-ts 0.1.10** — pins the matching `moxml-wasm-0.1.11.tgz` bundle.

- `cargo add moxml --features leptris-engine` · crates.io 0.1.11
- `pip install moxml==0.1.1` · PyPI
- moxml-ts 0.1.10 rides the v0.1.11 wasm pin

Read the [Rust and engine notes](/docs/architecture) and the [conformance guide](/docs/conformance).
