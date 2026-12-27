---
title: "canon 0.3.144: standard patch formats — RFC 6902 JSON Patch, RFC 7396 merge patch, RFC 5261 XML Patch"
description: "Turn a canon comparison into an interoperable edit script: RFC 6902 JSON Patch over RFC 6901 pointers for JSON and YAML, RFC 7396 JSON Merge Patch, and an RFC 5261 XML diff document with XPath selectors — each with apply, stdio and a round-trip guarantee."
pubDate: 2026-12-27
author: the moxml team
tags:
  - release
  - canon
  - patch
---

canon's comparison answers *are these equivalent, and what differs?* — **canon 0.3.144**
answers the next question: *how do I turn one document into the other?* — in the
standard IETF and W3C patch formats, so the result is an interoperable edit
script rather than a proprietary diff:

- **JSON and YAML**: RFC 6902 JSON Patch over RFC 6901 JSON Pointers, plus
  RFC 7396 JSON Merge Patch.
- **XML**: RFC 5261 XML Patch — a `<diff>` document of `<add>`, `<replace>`
  and `<remove>` operations located by XPath selectors.

```bash
gem install canon
```

## JSON Patch (RFC 6902)

`Canon.patch(from, to)` emits the operations taking one JSON document to
another, computed over canon's canonical data model: values that
canonicalize identically are never patched, so two equivalent documents yield
an empty patch.

```ruby
require "canon"

ops = Canon.patch('{"a":1,"b":2}', '{"a":3}')
# => [{"op"=>"replace", "path"=>"/a", "value"=>3},
#     {"op"=>"remove", "path"=>"/b"}]

Canon.apply_patch('{"a":1,"b":2}', ops)
# => "{\n  \"a\": 3\n}"
```

Objects patch by key add/remove/replace; arrays align position-anchored, the
generator simulating RFC 6902's sequential application on a working copy so
every index is valid at the moment its operation runs — and a re-ordered
element is one `move`, not a remove plus an add.

```ruby
Canon.patch("[1,2,3]", "[1,3,2]")
# => [{"op"=>"move", "from"=>"/2", "path"=>"/1"}]
```

The same layer runs over YAML data (`format: :yaml`), values carried as data
so the YAML lane never round-trips through JSON, and `1` vs `1.0` stays a
difference. `apply` accepts hand-written patches too (`copy` and `test`
included), and raises `Canon::PatchError` naming the first operation whose
pointer does not resolve, whose index is out of range, or whose `test` fails.

## JSON Merge Patch (RFC 7396)

For the three-way-merge case, `Canon.merge_patch` / `Canon::Patch.merge_generate`
emit and apply RFC 7396: objects merge recursively, `null` deletes, arrays
replace wholesale. A target carrying a `null` member cannot be expressed as a
merge patch (`null` is the delete operator) and raises
`Canon::PatchUnrepresentableError`.

```ruby
Canon.merge_patch('{"a":1,"b":2}', '{"b":null}')
# => "{\n  \"a\": 1\n}"
```

## XML Patch (RFC 5261)

`Canon.patch(from, to, format: :xml)` emits a `<diff>` document whose `sel`
selectors are XPath expressions rooted at the document root — element steps
with positional predicates, `@attr`, `text()[n]`, `comment()[n]`,
`processing-instruction('t')` — with namespace prefixes declared on the
`<diff>` element and matched by namespace URI.

```ruby
diff = Canon.patch(
  "<doc><p>Hello <em>world</em> today</p></doc>",
  "<doc><p>Hello <b>world</b> today!</p></doc>",
  format: :xml
)
```

```xml
<diff>
  <replace sel="doc/p/em"><b>world</b></replace>
  <replace sel="doc/p/text()[2]"> today!</replace>
</diff>
```

`Canon.apply_patch(document, diff, format: :xml)` parses a private copy of the
document (the input string is never mutated), applies the operations in
document order on the moxml DOM and returns canon's canonical XML form. Added
and replaced content is copied self-contained with its inherited namespace
declarations; text nodes that become neighbours are combined (RFC 5261
section 4.3.5); errors name the selector that matched nothing or more than
one node, an undefined prefix, a node-type mismatch, or an unknown operation.

## Round-trip guarantee

Every lane is gated by the property:

```
apply(a, generate(a, b)) ≡ b      under the format's canonical form
generate(a, a)                     is an empty patch
```

The JSON/YAML side runs seeded random-document pairs; the XML side runs a
seeded random-XML generator and every ordered pair of the XML fixture corpus.
The docs page — [docs/features/patch.adoc](https://github.com/moxml/canon/blob/main/docs/features/patch.adoc)
— carries the per-format operation mapping tables and selector rules.

## Command line

```bash
canon patch a.json b.json            # RFC 6902 JSON Patch
canon patch a.json b.json --merge    # RFC 7396 merge patch
canon patch a.xml b.xml              # RFC 5261 XML diff document
canon apply a.json patch.json        # prints the canonical result
canon apply a.xml patch.xml
```

The format is detected from the extension (`.json`, `.yaml`/`.yml`, `.xml`) or
set with `--format`; `--output FILE` writes the patch instead of printing it.

- Source: [moxml/canon](https://github.com/moxml/canon) · [RubyGems](https://rubygems.org/gems/canon)
- The canon-rs Rust port follows with the same surface: [canon-rs#7](https://github.com/moxml/canon-rs/issues/7)
