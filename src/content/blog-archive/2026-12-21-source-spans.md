---
title: "Source byte spans: every parsed node points back to its bytes"
description: "moxml-rs 0.1.17 adds source provenance — node_span, node_source_span, attribute_spans and ElementRow spans — so tools can map a node back to the input that produced it."
pubDate: 2026-12-21
author: the moxml team
tags:
  - release
  - rust
  - provenance
---

Editors, linters, error reporters and formatters all need the same thing: the
bytes in the input that produced a node. `moxml-rs` 0.1.17 adds exactly that.

## What's new in moxml-rs 0.1.17

- **`Document::node_span(id) -> Option<Range<usize>>`** — the whole element
  range in the parsed source.
- **`Document::node_source_span(id) -> Option<SourceSpan>`** — the pieces:
  `full`, the qualified `start_tag`, the `end_tag` (or `None` for a
  self-closing element) and the `self_closing` flag.
  `start_tag_span` / `end_tag_span` expose the ranges directly.
- **`attribute_spans(id)`** — the raw literal value range (between the
  quotes) of each attribute, aligned with `Document::attributes()`;
  `attribute_value_span(id, "p:name")` looks one up by qualified name.
- **`ElementRow` carries `span` and `attribute_spans`** — the row-shaped API
  exposes provenance too. Provenance fields are excluded from row equality.

```rust
use moxml::document::Document;

let src = br#"<record id="1042"><name>Ada</name></record>"#;
let doc = Document::parse(src)?;

let root = doc.root();
let span = doc.node_span(root).unwrap();
println!("{}", std::str::from_utf8(&src[span]).unwrap());
// => <record id="1042"><name>Ada</name></record>

let value = doc.attribute_value_span(root, "id").unwrap();
println!("{}", std::str::from_utf8(&src[value]).unwrap());
// => 1042

let tag = doc.node_source_span(root).unwrap();
assert_eq!(&src[tag.start_tag.clone()], b"<record id=\"1042\">");
assert_eq!(tag.self_closing, false);
```

Spans are `None` for built documents (nodes that were not parsed), so a
builder-made node stays honest about provenance.

## Try it

- [Rust guide](/docs/rust)
- `cargo add moxml` — v0.1.18
- Source: [moxml-rs](https://github.com/moxml/moxml-rs)
