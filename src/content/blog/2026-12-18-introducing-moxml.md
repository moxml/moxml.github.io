---
title: "Introducing moxml: one model for XML, JSON, TOML and YAML"
description: "moxml has a new home at github.com/moxml and www.moxml.org — the serializer engine for four formats, one model over the leptris, yeptris and teptris engines, runtimes for Ruby, Rust, Python, TypeScript and C."
pubDate: 2026-12-18
author: the moxml team
tags:
  - announcement
  - moxml
---

moxml is moving to its own home: the [moxml GitHub
organization](https://github.com/moxml) and this site,
[www.moxml.org](https://www.moxml.org). The mission is the same one the
processing model was built for — and the scope is now wider.

**moxml is the serializer engine for XML, JSON, TOML and YAML.**

One model owns the answers, over the primary engines **leptris** (XML),
**yeptris** (YAML and JSON) and **teptris** (TOML), and the runtimes bring
the same model to the languages programs live in:

- **Ruby** — the `moxml` gem, with leptris as the primary adapter;
- **Rust** — the `moxml` crate, the model and the document layer;
- **Python** — the pyo3 runtime;
- **TypeScript** — `moxml` over WebAssembly;
- **C** — a C library over a stable ABI, on the roadmap.

## Four formats, one model

Each format is a syntax over the same document model and the same committed
answers. There is no per-language dialect and no per-parser surprise:
document order, namespaces, result semantics, serialization shapes and
errors are settled once in the processing model, then pinned as executable
expectations. The shared conformance dataset — 177 cases across seven
families — drives every runtime row for row. Read the
[conformance guide](/docs/conformance) and the
[architecture](/docs/architecture) for how the layers fit.

## The mark

The new mark is four strokes, one **M**: each stroke is a format in its own
colour — XML in magenta, JSON in violet, TOML in azure, YAML in cyan — and
together they draw the letter of the name. The node where they meet is the
model. The [about page](/about) tells the full story.

## Start here

- [Getting started](/docs/getting-started)
- [The formats](/docs/formats)
- [The Ruby runtime](/docs/ruby) and the [TypeScript runtime](/docs/typescript)
- The source: [moxml/moxml-ruby](https://github.com/moxml/moxml-ruby) and
  [moxml/moxml-rs](https://github.com/moxml/moxml-rs)
