---
title: "Structural XSD validation in Rust: the moxml::xsd face"
description: "moxml-rs 0.1.14 adds XSD structural validation — Schema::compile, validate, validate_xml and structured findings — and 0.1.15 adds the facade helpers."
pubDate: 2026-12-21
author: the moxml team
tags:
  - release
  - xsd
  - rust
---

Validate a document against an XSD schema without leaving the moxml model.

## What's new in moxml-rs 0.1.14

- **`moxml::xsd`** — `Schema::compile` / `compile_xsd`, `compile_file` /
  `compile_set`, `validate`, `valid`, `validate_xml`, and `ValidationError`.
- **A tier-1 content model** — named and inline elements, complex and simple
  types, `sequence` / `choice` / `all` content models, attributes,
  strict/lax/skip wildcards, substitution groups and built-in lexical
  checks.
- **Structured findings** — each `ValidationError` carries the message, the
  line and column when the engine reports one, and the element/component
  path.
- **Ruby-aligned serialization** — `SerializeOptions::expand_empty` now
  defaults to `true` (long-form `<a></a>`, matching the Ruby facade);
  `expand_empty = false` emits `<a/>`. The 20 serialization conformance rows
  pass byte-identically.

```rust
use moxml::document::Document;
use moxml::xsd::Schema;

let schema = Schema::compile(xsd_text)?;
let doc = Document::parse(b"<record id=\"1042\"><name>Ada</name></record>")?;

for error in schema.validate(&doc) {
    println!(
        "{}:{} {}",
        error.line.unwrap_or(0),
        error.column.unwrap_or(0),
        error.message
    );
}

let violations = schema.validate_xml("<record/>")?;
```

## moxml-rs 0.1.15 — the facade helpers

- `Schema::declarations`, `Schema::version` (reads `vc:minVersion="1.1"`),
  `Schema::simple_valid`, `Schema::structured_errors`.
- `xsd::builtin_valid` and `xsd::supported`.

## Try it

- [Rust guide](/docs/rust) · [Conformance](/docs/conformance) — the
  `xsd_structural` family runs in every runtime row.
- `cargo add moxml`
- Source: [moxml-rs](https://github.com/moxml/moxml-rs)
