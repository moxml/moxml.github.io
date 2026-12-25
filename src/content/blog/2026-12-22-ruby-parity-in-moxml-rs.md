---
title: "moxml-rs 0.1.18: full moxml-ruby facade parity"
description: "The Rust crate reaches full moxml-ruby facade parity — document metadata, mutation, XPath/CSS, XSLT, XMLDSig, RELAX NG, SAX and streaming — pinned by tests/ruby_parity.rs."
pubDate: 2026-12-22
author: the moxml team
tags:
  - release
  - rust
  - parity
---

`moxml-rs` 0.1.18 closes the gap: the Rust crate is now at full parity with
the Ruby `moxml` facade — the same surface, the same committed answers.

## What's in 0.1.18

- **Document metadata** — declaration, DOCTYPE, base URI, parse diagnostics,
  and parse config with entity modes (`EntityMode::{Expand, Keep, Disabled}`,
  custom entities, `allow_doctype`, recovery diagnostics).
- **DOM mutation and fragments** — `append_child`, `insert_before` /
  `insert_after`, `replace_node`, `remove_node`, `set_content`,
  `set_node_name`, attribute and namespace helpers; `parse_fragment`,
  `append_fragment`.
- **A fluent builder** — `builder::Builder`, document and fragment modes.
- **C14N algorithms and subsets** — inclusive, exclusive, node-set subset
  canonicalization (`canonicalize_subset`, `canonicalize_subset_nodes`,
  `canonicalize_node`).
- **XPath 1.0 and CSS** — `xpath::evaluate` / `evaluate_from` /
  `evaluate_with_variables`, the CSS selector → XPath translator (`css`,
  `at_css`).
- **SAX, streaming, materialization** — `sax::Handler`, the pull `Reader`,
  `iterparse`, `Materializer`, `Plan` and `StructPlan`.
- **Schemas and transforms** — RELAX NG (`relaxng::Schema`), XSLT
  (`xslt::Stylesheet`), native XSD validation.
- **XML Signature** — the W3C xmldsig-core model and sign/verify (RSA, HMAC,
  ECDSA, DSA; enveloped-signature and base64 transforms).
- **HTML fragments** and reference serialization.

```rust
use std::collections::HashMap;
use moxml::builder::Builder;
use moxml::document::Document;
use moxml::xpath::{evaluate, evaluate_from};

let mut b = Builder::new();
b.declaration("1.0", Some("UTF-8"), None)?;
b.element("record", &[("id", "1042")], |b| {
    b.element("name", &[], |b| b.text("Ada"))?;
    Ok(())
})?;
let doc = b.into_document()?;

let found = evaluate(&doc, "//record[@id='1042']/name", &HashMap::new())?;
println!("{}", found.to_string_value()); // => Ada
```

The parity surface is pinned by `tests/ruby_parity.rs`.

## Try it

- [Rust guide](/docs/rust) — the full moxml-rs surface
- `cargo add moxml` — v0.1.18
- Source: [moxml-rs](https://github.com/moxml/moxml-rs)
