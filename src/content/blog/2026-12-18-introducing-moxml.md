---
title: "Introducing moxml: one model for XML, JSON, TOML and YAML"
description: "moxml is the serializer engine for four formats and five runtimes. One processing model settles the answers; Ruby, Rust, Python, TypeScript and C share them."
pubDate: 2026-12-18
author: the moxml team
tags:
  - announcement
  - moxml
---

moxml has a new home: the [moxml GitHub organization](https://github.com/moxml) and this site, [www.moxml.org](https://www.moxml.org).

The project started with a simple complaint: every XML parser answers the hard questions differently. Namespace inheritance, empty-element shape, entity restoration, error taxonomy, serialization order — each engine picks its own defaults, and every language binding adds another layer of dialect. Port a document pipeline from one parser to another and you spend a week rediscovering those choices.

moxml is our answer: **one processing model, four formats, five runtimes.**

## What moxml is

moxml is a serializer engine for **XML, JSON, TOML and YAML**. One document model owns the answers; the engines do the parsing and writing.

- **leptris** — the primary XML engine
- **yeptris** — YAML and JSON
- **teptris** — TOML

The same model is exposed through:

| Runtime | Package | Engine |
| --- | --- | --- |
| Ruby | `moxml` gem | leptris, with nokogiri, libxml, REXML and oga adapters |
| Rust | `moxml` crate | the model and document layer, plus the leptris engine backend |
| Python | `moxml` on PyPI | PyO3 bindings over moxml-rs |
| TypeScript | `moxml` on npm | WebAssembly over moxml-rs |
| C | stable ABI | on the roadmap |

## One model, not four dialects

Every format is a syntax over the same document model. Document order, namespace resolution, result semantics, serialization shape and the error taxonomy are settled once in the [processing model](/docs/architecture), then pinned as executable expectations.

The shared [conformance dataset](/docs/conformance) drives every runtime row for row: 177 cases across seven families. When a Rust answer changes, the Ruby and TypeScript rows change with it — or the build fails.

> **Why it matters:** a pipeline that works in Ruby keeps working when the heavy lifting moves to Rust or WebAssembly. The answers are the contract, not the implementation.

## Try it

Ruby:

```ruby
require "moxml"

doc = Moxml.parse("<note><to>Ada</to></note>")
doc.root.add_child("<from>Grace</from>")
puts doc.to_xml
```

Rust:

```rust
let doc = moxml::parse("<note><to>Ada</to></note>")?;
println!("{}", doc.to_xml());
```

TypeScript:

```ts
import { parse } from "moxml";

const doc = parse("<note><to>Ada</to></note>");
console.log(doc.toXml());
```

## What ships next

The blog will cover each feature as it lands: canonical XML and digests, the Python runtime, the leptris engine backend for Rust, and the Ruby Ractor-safety work. Releases stay on the [changelog](/changelog).

## Start here

- [Getting started](/docs/getting-started)
- [The formats](/docs/formats)
- [The Ruby runtime](/docs/ruby)
- [The TypeScript runtime](/docs/typescript)
- [The Python runtime](/docs/python)
- Source: [moxml-ruby](https://github.com/moxml/moxml-ruby), [moxml-rs](https://github.com/moxml/moxml-rs), [moxml-py](https://github.com/moxml/moxml-py), [moxml-ts](https://github.com/moxml/moxml-ts)
