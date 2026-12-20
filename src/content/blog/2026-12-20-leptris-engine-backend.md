---
title: "The leptris engine backend lands in moxml-rs"
description: "moxml-rs 0.1.11 adds LeptrisEngine (the libleptris backend behind the leptris-engine feature), moxml-py 0.1.1 and moxml-ts 0.1.10 ride the same model release."
pubDate: 2026-12-20
author: the moxml team
tags:
  - release
  - leptris
  - rust
  - python
  - typescript
---

The engine family gets its first native Rust binding in moxml-rs.

## moxml-rs 0.1.11 — the leptris engine backend

The `leptris-engine` cargo feature adds `moxml::document::LeptrisEngine`, an
`Engine` implementation over libleptris through the `leptris` 1.11.0 crate.
It parses through libleptris's DOM — parse options, node kinds, namespaces,
attribute snapshot, mixed children, document-level prolog/epilog nodes, the
DOCTYPE and depth policies — and serializes by building a libleptris
document from the arena with the namespace declarations and options the
reference writer emits.

The backend is additive: `ReferenceEngine` remains the default until the
remaining parity items land, and `LeptrisEngine` is pinned against it by
`tests/leptris_engine.rs` (element rows over the vendored data-plane dataset,
namespace/CDATA/comment/PI samples, DOCTYPE and depth policies, serialize
options and built-document serialization). The feature links libleptris at
build time (`LEPTRIS_LIB_PATH` or a system install).

Upstream, the native safe faces shipped in leptris-rs 1.11.0, and the
engine's reject-DOCTYPE flag, configurable entity-expansion cap, prolog
comment writer and document children chain are fixed in libleptris 1.10.5
(leptris/leptris#2386, #2387, #2388); the >255-attribute wrap is
leptris/leptris#2394.

## moxml-py 0.1.1 and moxml-ts 0.1.10

The Python wheels (abi3, cp310+) rebuild against moxml-rs 0.1.11, and the
TypeScript package pins the matching moxml-wasm bundle
(`moxml-wasm-0.1.11.tgz`). Both keep their existing surfaces.

- `cargo add moxml --features leptris-engine` · crates.io 0.1.11
- `pip install moxml==0.1.1` · PyPI
- moxml-ts 0.1.10 rides the v0.1.11 wasm pin
