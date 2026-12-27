---
title: "The engine family lands in moxml-rs, moxml-ts and Python"
description: "moxml-rs 0.1.11 adds the libleptris engine backend behind LeptrisEngine; moxml-rs 0.1.16 makes the engine family native and unconditional, and moxml-ts 0.1.13 exposes leptris, yeptris and teptris."
pubDate: 2026-12-20
author: the moxml team
tags:
  - release
  - engines
  - leptris
  - rust
  - typescript
---

The models and the engines are no longer separate stories: each runtime now
carries the same engine family — **leptris** for XML, **yeptris** for YAML
and JSON, **teptris** for TOML — over the same harmonized model.

## moxml-rs 0.1.11 — the leptris engine backend

`moxml::document::LeptrisEngine` implements the `Engine` trait over
libleptris through the `leptris` crate. It parses through libleptris's DOM —
parse options, node kinds, namespaces, attribute snapshot, mixed children,
document-level prolog/epilog nodes, the DOCTYPE and depth policies — and
serializes by building a libleptris document from the arena.

```rust
use moxml::document::{Engine, LeptrisEngine, ParserPolicy};

let doc = LeptrisEngine.parse(b"<r><a>1</a></r>", &ParserPolicy::default())?;
println!("{}", doc.to_xml()?);
```

The backend is pinned against the reference engine by its parity suite
(element rows over the vendored data-plane dataset, namespace / CDATA /
comment / PI samples, DOCTYPE and depth policies, serialize options).

## moxml-rs 0.1.16 — the engine family, native and unconditional

Native builds now depend on **leptris-rs**, **yeptris-rs** and **teptris-rs**
directly:

- `moxml::leptris`, `moxml::yeptris`, `moxml::teptris` re-export the three
  engine crates intact.
- `moxml::json` / `moxml::yaml` delegate to yeptris-rs, `moxml::toml` to
  teptris-rs.
- `LeptrisEngine` and the HTML/XHTML faces are available on native targets
  without a feature gate (the legacy `leptris-engine` feature name remains
  accepted).

```rust
let json = moxml::json::parse(r#"{"a": 1}"#)?;
let yaml = moxml::yaml::parse("a: 1\n")?;
```

## moxml-ts 0.1.13 — the engine family in TypeScript

The TypeScript package depends on and exposes `leptris-ts` (npm `leptris`),
`yeptris-ts` (npm `yeptris`) and `teptris-ts` (npm `teptris`), with format
helpers over the delegates:

```ts
import {
  parseJson, serializeJson,
  parseYaml, parseYamlAll, serializeYaml,
  parseToml, serializeToml,
} from "@moxml/moxml";
```

The Python runtime rides the same model releases: moxml 0.1.1 and 0.1.2
build against moxml-rs 0.1.11 and 0.1.12 (keeping the pure-Rust reference
engine so the wheels need no libleptris).

## Where to go next

- [The engines guide](/docs/engines) · [Architecture](/docs/architecture)
- `cargo add moxml` — crates.io · `npm install @moxml/moxml` · `pip install moxml`
- Source: [moxml-rs](https://github.com/moxml/moxml-rs), [moxml-ts](https://github.com/moxml/moxml-ts), [moxml-py](https://github.com/moxml/moxml-py)
