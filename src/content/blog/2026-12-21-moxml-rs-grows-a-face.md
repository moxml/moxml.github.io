---
title: "moxml-rs grows a face: HTML, XSD validation and byte spans"
description: "moxml-rs 0.1.12–0.1.17: HTML parsing and serialization on the same arena as XML, a structural XSD validation face with structured findings, and source byte spans that point every parsed node back at the bytes that produced it — with the Ruby-aligned serialization default and exclusive C14N landing alongside."
pubDate: 2026-12-21
author: the moxml team
tags:
  - release
  - rust
  - html
  - xsd
  - provenance
---

Between 0.1.12 and 0.1.17 the Rust crate grew three faces that have little to
do with each other on paper, and everything to do with each other in practice.
HTML parsing and serialization arrived on the same arena as XML, XSD
validation arrived with a structural content model behind it instead of a
lexical check alone, and source byte spans arrived so a parsed node can point
back at the input that produced it. Together they turn the crate from "the
model, in Rust" into something a tool can be built on: read HTML the way a
browser or libxml2 would, validate the result against a schema, and report
errors against the original bytes.

| release | what it added |
| --- | --- |
| 0.1.12 | the HTML processing-model face — `parse_html`, `parse_html4`, `to_html`, HTML fragments |
| 0.1.13 | crates.io trusted publishing; the HTML face suite hardened against engine revisions |
| 0.1.14 | structural XSD validation, the long-form serialization default, XHTML serialization, all seven conformance families |
| 0.1.15 | exclusive C14N 1.0 and the XSD facade helpers |
| 0.1.17 | source byte spans and an iterative, unbounded document build |

## HTML on the moxml model

`moxml-rs` 0.1.12 brings HTML into the same processing model as XML: the same
arena, the same node handles, the same serialization discipline.

- **`Document::parse_html`** — the WHATWG HTML lane, backed by libleptris.
- **`Document::parse_html4`** — the libxml2/Nokogiri compatibility lane.
- **`Document::parse_html_with`** — explicit control through `HtmlParseOptions`
  and `HtmlParseMode::{Whatwg, Html4}`.
- **`Document::to_html` / `to_html_with`** — HTML-method serialization: void
  elements unclosed (`<br>`), raw `script` and `style` text, no XML
  declaration. It works on HTML-parsed, built and XML documents alike, so a
  document assembled by the builder can be written out as HTML without a
  round trip through a parser.
- **HTML fragments** — `parse_html_fragment` /
  `parse_html_fragment_with` return an `HtmlFragment`, and `to_xhtml` /
  `to_xhtml_with` serialize XHTML.
- **`LeptrisEngine::parse_html` and `LeptrisEngine::serialize_html`** expose
  the engine calls directly.

```rust
use moxml::document::Document;

let doc = Document::parse_html(b"<p>one<br>two")?;
println!("{}", doc.to_html()?);
// => <p>one<br>two
```

Element rows, node handles and canonicalization work on the HTML tree exactly
as they do on XML — which is the claim the whole design rests on, because it
means the model faces do not need an HTML special case.

Two lanes is a deliberate choice rather than an accident of packaging. WHATWG
parsing is what a browser does; HTML4 is what libxml2 and therefore Nokogiri
do. A document pipeline that migrates from Nokogiri needs the second, and a
pipeline that needs to agree with the web needs the first. Naming both and
letting the caller choose is the only way to be honest about the difference.

The release also tidied the dependency graph: `quick-xml` became optional
behind the `strict-admission` feature, with `default = ["wasm-bindings",
"strict-admission"]` keeping existing builds unchanged and
`default-features = false, features = ["leptris-engine"]` carrying no
`quick-xml` at all — asserted in CI, not assumed. `tests/html_face.rs` covers
the WHATWG and HTML4 lanes, void elements, raw script text, HTML serialization
of a built document, indent, `parse_html_with` against the engine, and UTF-8
rejection.

0.1.13 added no public API. It moved releases to crates.io trusted publishing
through GitHub Actions OIDC, with no stored registry token, and it pinned the
HTML face suite to an explicit element context instead of
parser-version-specific implied-head placement for a leading `script` — so the
suite stops breaking when the engine moves.

`@moxml/moxml` 0.1.12 pins the moxml-rs 0.1.14 wasm bundle, which carries the
HTML face, the long-form serialization default and the XSD validation face,
and exposes HTML through the engine face as `parseHtml`.

## Structural XSD validation

0.1.14 answers the validation question with a face instead of a warning.
`moxml::xsd` compiles a schema source and validates a parsed document against
it: `Schema::compile` / `compile_xsd`, `compile_file` / `compile_set`,
`validate`, `valid`, `validate_xml`, and a `ValidationError` type.

```rust
use moxml::document::Document;
use moxml::xsd::Schema;

let schema = Schema::compile(xsd_text)?;
let doc = Document::parse(b"<record id=\"1042\"><name>Ada</name></record>")?;

for error in schema.validate(&doc) {
    println!("{}:{} {}", error.line.unwrap_or(0), error.column.unwrap_or(0), error.message);
}

let violations = schema.validate_xml("<record/>")?;
```

The content model is tier 1: named and inline elements, complex and simple
types, `sequence` / `choice` / `all` content models, attributes,
strict/lax/skip wildcards, substitution groups, abstract and `xsi:nil` checks,
and built-in lexical validation. What matters for a pipeline is the shape of
the answer — a `ValidationError` carries the message, the line and column when
the engine reports one, and the element/component path, so a validation failure
is data a tool can render rather than a sentence it has to parse. 0.1.15 adds
the facade helpers around it: `Schema::declarations`, `Schema::version`
(reading `vc:minVersion="1.1"`), `Schema::simple_valid`,
`Schema::structured_errors`, plus `xsd::builtin_valid` and `xsd::supported`.

0.1.14 is also where the crate's serialization stopped differing from Ruby's.
`SerializeOptions::expand_empty` now defaults to `true`, emitting long-form
`<a></a>`; `expand_empty = false` emits `<a/>`. The 20 serialization
conformance rows pass byte-identically, and the same release grew the XHTML
side — `Document::to_xhtml` / `to_xhtml_with` and `HtmlSerializeOptions::xhtml`
with void elements self-closed, non-void elements paired, raw text XML-escaped
and no declaration — plus WHATWG-default and html4 mode parity tests, SVG and
MathML namespaces, and `foreignObject` camelCase.

The Ruby-alignment work is what let the Rust tier run all seven conformance
families — 177 rows at schema 5 — by adding the `serialization` and
`xsd_structural` runners. Python picked the default up too: `moxml` 0.1.3 rides
0.1.14 and takes `to_xml(..., expand_empty=True)` as its long-form default.

## Source byte spans

Editors, linters, error reporters and formatters all need the same thing: the
bytes in the input that produced a node. `moxml-rs` 0.1.17 adds exactly that.

- **`Document::node_span(id) -> Option<Range<usize>>`** — the whole element
  range in the parsed source.
- **`Document::node_source_span(id) -> Option<SourceSpan>`** — the pieces:
  `full`, the qualified `start_tag`, the `end_tag` (or `None` for a self-closing
  element) and the `self_closing` flag. `start_tag_span` and `end_tag_span`
  expose the ranges directly.
- **`attribute_spans(id)`** — the raw literal value range, between the quotes,
  of each attribute, aligned with `Document::attributes()`; and
  `attribute_value_span(id, "p:name")` looks one up by qualified name.
- **`ElementRow` carries `span` and `attribute_spans`**, so the row-shaped API
  exposes provenance too. Provenance fields are excluded from row equality, so
  engine tiers without offsets still compare equal.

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

Three conventions are worth stating because a tool that gets them wrong will
misreport positions. Ranges are half-open raw byte offsets into the input, not
character offsets — which is what a span is for, since slicing the input by a
character count on a multibyte document would be wrong by construction. A
leading UTF-8 BOM is counted, so the first element starts at byte 3. And parser
error offsets use the same raw-byte convention, which means an error and the
node it complains about can be plotted on one axis.

Spans are `None` for built documents, because a node that was never parsed has
no bytes to point at. A builder-made node stays honest about provenance instead
of inventing a position.

0.1.17 also rebuilt document construction: `Document::build` is iterative and
unbounded, so a 20,000-level `ElementSpec` chain builds, serializes and
reparses under a raised `ParserPolicy::max_depth` without recursion,
`ElementSpec::drop` drains nested specs iteratively, and `Document::append_element`
is O(1) with no ancestor walk and no depth cap. Deep documents are a normal
shape in publishing pipelines, and a recursive build turns them into a stack
overflow. `@moxml/moxml` 0.1.14 rides this bundle.

## Where to read the releases

- [moxml-rs releases](https://github.com/moxml/moxml-rs/releases) ·
  [compare v0.1.11...v0.1.17](https://github.com/moxml/moxml-rs/compare/v0.1.11...v0.1.17)
- The [Rust guide](/docs/rust) carries the three faces as they stand today.
- [Conformance](/docs/conformance) — the `serialization` and `xsd_structural`
  families run in every runtime row.
- [moxml-ts releases](https://github.com/moxml/moxml-ts/releases) for the wasm
  bundle pins, and [moxml-py releases](https://github.com/moxml/moxml-py/releases)
  for the Python side of the long-form default.
