---
title: "HTML on the moxml model: WHATWG parsing, HTML4 compatibility, HTML serialization"
description: "moxml-rs 0.1.12 adds the HTML processing-model face — parse_html, parse_html4 and to_html over the same harmonized arena as XML — and moxml-ts 0.1.12 rides it."
pubDate: 2026-12-20
author: the moxml team
tags:
  - release
  - html
  - rust
  - typescript
---

`moxml-rs` 0.1.12 brings HTML into the same processing model as XML: the
same arena, the same node handles, the same serialization discipline.

## What's new in moxml-rs 0.1.12

- **`Document::parse_html`** — the WHATWG HTML lane, backed by libleptris.
- **`Document::parse_html4`** — the libxml2/Nokogiri compatibility lane.
- **`Document::parse_html_with`** — explicit control with
  `HtmlParseOptions` and `HtmlParseMode::{Whatwg, Html4}`.
- **`Document::to_html` / `to_html_with`** — HTML-method serialization: void
  elements unclosed (`<br>`), raw `script`/`style` text, no XML declaration —
  and it works on HTML-parsed, built and XML documents alike.
- **HTML fragments** — `parse_html_fragment` /
  `parse_html_fragment_with` return an `HtmlFragment`; `to_xhtml` /
  `to_xhtml_with` serialize XHTML.
- `LeptrisEngine::parse_html` and `LeptrisEngine::serialize_html` expose the
  engine calls directly.

```rust
use moxml::document::Document;

let doc = Document::parse_html(b"<p>one<br>two")?;
println!("{}", doc.to_html()?);
// => <p>one<br>two
```

Element rows, node handles and canonicalization work on the HTML tree the
same way they do on XML.

## TypeScript rides the same release

`@moxml/moxml` 0.1.12 pins the moxml-rs v0.1.14 wasm bundle — the HTML face,
the long-form serialization default and the XSD validation face — and
`moxml` exposes HTML through the engine face (`parseHtml`).

## Try it

- [The formats guide](/docs/formats) · [Rust guide](/docs/rust)
- `cargo add moxml` · `npm install @moxml/moxml`
- Source: [moxml-rs](https://github.com/moxml/moxml-rs) · [moxml-ts](https://github.com/moxml/moxml-ts)
