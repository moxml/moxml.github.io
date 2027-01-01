---
title: "canon on the moxml model: one contract, four runtimes, standard patch formats"
description: "canon — canonical forms, canonical digests and semantic comparison for XML, HTML, JSON and YAML — moves into the moxml organization as 0.3.140, splits into one repository per runtime (canon, canon-rs, canon-py, canon-ts) pinned to each other by a shared corpus, and answers the next question with 0.3.144: RFC 6902 JSON Patch, RFC 7396 merge patch and RFC 5261 XML Patch."
pubDate: 2026-12-27
author: the moxml team
tags:
  - release
  - canon
  - comparison
  - rust
  - python
  - typescript
---

The model answers what a document is. The question a program asks next is
whether two documents are the same, and the question after that is how to turn
one into the other. **canon** is the layer that answers both, and in the last
week of December it changed address, split into four runtimes, and grew the
patch formats. If you are adopting canon, you can now use one contract across
Ruby, Rust, Python and TypeScript. This is the one note that tells that story.

| release | what it did |
| --- | --- |
| 0.3.140 | canon joins the moxml organization; worker-Ractor-safe comparison and diff formatting |
| 0.3.141 | repository references move to moxml; canon-rs moves to its own repository; HTML canonical form on the WHATWG lane |
| 0.3.142 | RFC 8785 JCS refuses duplicate object keys independently of the `json` gem |
| 0.3.143 | Ruby 4.1 support (prism is a bundled gem) |
| 0.3.144 | standard patch formats — RFC 6902, RFC 7396 and RFC 5261 — and a security policy |

## canon joins the moxml organization

**canon** is now part of the moxml organization: the
[moxml/canon](https://github.com/moxml/canon) repository, released as
**v0.3.140**. canon adds the layer above the model — canonical forms, digests,
and semantic comparison for XML, HTML, JSON and YAML — and it runs on the moxml
model itself.

```bash
gem install canon
```

The canonicalization face is W3C Canonical XML 1.1 across inclusive, exclusive
and subset forms, and the canonical digest is the lowercase SHA-256 of that
canonical form:

```ruby
require "canon"
require "canon/xml/c14n"

Canon::Xml::C14n.canonicalize('<r b="2" a="1"/>')
# => "<r a=\"1\" b=\"2\"></r>"

Canon.digest_xml('<r b="2" a="1"/>')
# => "c26e858d13007de4510422bd23a80bd7fd6bababd661a242586896ab2fae7023"

Canon.format('<root><b>2</b><a>1</a></root>', :xml)
Canon.format('{"b":2,"a":1}', :json)
```

Comparison is by expanded name — namespace URI plus local name — so prefixes
and formatting never affect the answer. Match profiles (`:strict`,
`:spec_friendly`, `:rendered`, `:content_only`) cover the common policies, and
the semantic tree diff (`diff_algorithm: :semantic`) finds moved and renamed
nodes rather than flagging them; a verbose comparison result carries the
operations — `INSERT`, `DELETE`, `UPDATE`, `MOVE` — as data.

```ruby
Canon::Comparison.equivalent?(
  '<root><a>1</a></root>',
  "<root>\n  <a>1</a>\n</root>",
)   # => true

result = Canon::Comparison.equivalent?(
  xml1, xml2, verbose: true, diff_algorithm: :semantic
)
result.operations     # => [INSERT, DELETE, UPDATE, MOVE, ...]
```

Four RSpec matchers put that comparison into tests —
`be_xml_equivalent_to`, `be_json_equivalent_to`, `be_yaml_equivalent_to` and
`be_html_equivalent_to` — and a CLI (`canon format input.xml --mode pretty`,
`canon diff file1.xml file2.xml --verbose`) puts it on the command line.

Underneath, canon runs on the moxml model: XML on the leptris engine through
moxml, with Nokogiri optional and loaded only for HTML support and the raw
`CANON_XML_BACKEND=nokogiri` engine; JSON and YAML on yeptris. That is the
point of the move into the moxml organization — canon is not a second set of
answers about what a document is, it is the comparison contract resting on the
model's.

Two smaller fixes got the Ruby line ready for the new year. 0.3.142 makes RFC
8785 canonicalization refuse duplicate object keys independently of the
resolved `json` gem: `{"a":1,"a":2}` now raises on every Ruby, not only where
json 3.x happens to be installed. 0.3.143 supports Ruby 4.1, where `prism` is
a bundled gem: the opt-in expectation rebaseliner resolves the interpreter's
own parser (`Ruby::Prism`) and falls back to the gem on earlier Rubies.

## Ractor-safe comparison

From 0.3.140 the comparison API and the diff formatters run inside worker
Ractors. The split follows the same two-store rule as moxml: the character
maps, the comparison and configuration tables and the formatter list are
published read-only, while the caches, the Rebaseliner's state and the config
are per Ractor. A worker produces the same answers as the main Ractor.

```ruby
result = Ractor.new do
  Canon::Comparison.equivalent?(
    "<root><a>1</a></root>", "<root>\n  <a>1</a>\n</root>"
  )
end.value
# => true
```

Worker XML on canon runs on the leptris engine via moxml. Selecting the
Nokogiri engine in a worker raises `Canon::RactorUnsafeEngineError` naming the
worker-safe lane, instead of failing somewhere inside a C extension.

## One contract, four runtimes

The canon contract — canonical forms, canonical SHA-256 digests and
canonical-equivalence comparison with structured differences — now lives in one
repository per runtime language:

| runtime | repository | distribution |
| --- | --- | --- |
| Ruby | [moxml/canon](https://github.com/moxml/canon) | `gem install canon` |
| Rust | [moxml/canon-rs](https://github.com/moxml/canon-rs) | `cargo add canon-rs` |
| Python | [moxml/canon-py](https://github.com/moxml/canon-py) | PyO3 wheels over canon-rs |
| TypeScript / WASM | [moxml/canon-ts](https://github.com/moxml/canon-ts) | npm package over the canon-rs wasm bundle |

The Ruby gem is the contract. The Rust crate is the one implementation the
other runtimes bind to — and all four are pinned to each other through the
shared conformance corpus: the released gem re-derives every corpus row on
every canon-rs CI run, and canon-rs main reproduces the same corpus from the
gem's main. A canonical-form change on either side lands as a red run in both
repositories, never as a silent divergence.

**canon-rs** is that implementation. Its formats are XML (inclusive C14N 1.1),
JSON (RFC 8785 JCS and Ruby's sorted formatter), YAML (Psych-byte canonical
forms), HTML on the WHATWG engine parse, and a plain-text string comparison.
Its comparison face carries the gem's named profiles — `default`, `strict`,
`rendered`, `spec_friendly`, `content_only`, `html4`, `html5` — plus
per-dimension match options and named `ProfileDefinition`s, returning
structured `Difference`s with the gem's snake_case codes. A `vendored` feature
compiles the leptris and yeptris engines from their bundled sources with
nothing but a C compiler, and a `wasm` feature exposes the whole contract as a
wasm-bindgen module, attached to every GitHub release as
`canon-wasm-<version>.tgz`. canon-rs 0.1.3 is the first release from the
`moxml/canon-rs` home, published through crates.io Trusted Publishing, with
the cross-runtime fixtures — `conformance.json` and `html_conformance.json` —
shared with the Ruby gem.

**canon-py** is PyO3 bindings over canon-rs with the engines compiled into
abi3 (Python 3.10+) wheels across a fourteen-platform wheel matrix. Every
profile, the structured differences, `canonical_bytes` and the Ruby
`Canon.format` parity functions (`ruby_canonical_form`,
`ruby_canonical_digest`) are bound, refusals raise `ValueError`, the test
suite drives every row of the conformance corpus through the bindings, and a
corpus-drift job compares the vendored snapshot against canon-rs main.

**canon-ts** is a typed binding over the canon-rs WebAssembly bundle, shipped
in the npm tarball for Node and the browser. It exposes `canonicalForm`,
`equivalent`, `diff` and `CanonError`, and `normativeDifferences()` on a
result; the bundle carries the leptris engine for XML and HTML and the Rust
JSON implementation, and refuses YAML explicitly because the YAML engine has
no freestanding wasm build yet. Every refusal is a `CanonError`.

## Standard patch formats

canon's comparison answers *are these equivalent, and what differs?* — **canon
0.3.144** answers the next question: *how do I turn one document into the
other?* — in the standard IETF and W3C patch formats, so the result is an
interoperable edit script rather than a proprietary diff. JSON and YAML get RFC
6902 JSON Patch over RFC 6901 JSON Pointers plus RFC 7396 JSON Merge Patch;
XML gets RFC 5261 XML Patch — a `<diff>` document of `<add>`, `<replace>` and
`<remove>` operations located by XPath selectors.

`Canon.patch(from, to)` emits the operations computed over canon's canonical
data model: values that canonicalize identically are never patched, so two
equivalent documents yield an empty patch.

```ruby
ops = Canon.patch('{"a":1,"b":2}', '{"a":3}')
# => [{"op"=>"replace", "path"=>"/a", "value"=>3},
#     {"op"=>"remove", "path"=>"/b"}]

Canon.apply_patch('{"a":1,"b":2}', ops)

Canon.patch("[1,2,3]", "[1,3,2]")
# => [{"op"=>"move", "from"=>"/2", "path"=>"/1"}]
```

Objects patch by key add, remove and replace; arrays align position-anchored,
and the generator simulates RFC 6902's sequential application on a working copy
so every index is valid at the moment its operation runs — so a re-ordered
element is one `move`, not a remove plus an add. The same layer runs over YAML
data (`format: :yaml`) with values carried as data, so the YAML lane never
round-trips through JSON and `1` versus `1.0` stays a difference. `apply`
accepts hand-written patches too, `copy` and `test` included, and raises
`Canon::PatchError` naming the first operation whose pointer does not resolve,
whose index is out of range, or whose `test` fails. For the three-way-merge
case, `Canon.merge_patch` emits and applies RFC 7396: objects merge
recursively, `null` deletes, arrays replace wholesale, and a target carrying a
`null` member — which no merge patch can express, since `null` is the delete
operator — raises `Canon::PatchUnrepresentableError`.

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

The XML lane's `sel` selectors are XPath expressions rooted at the document
root — element steps with positional predicates, `@attr`, `text()[n]`,
`comment()[n]`, `processing-instruction('t')` — with namespace prefixes
declared on the `<diff>` element and matched by namespace URI.
`Canon.apply_patch(document, diff, format: :xml)` parses a private copy (the
input string is never mutated), applies the operations in document order on the
moxml DOM and returns canon's canonical XML form. Added and replaced content is
copied self-contained with its inherited namespace declarations, text nodes
that become neighbours are combined (RFC 5261 §4.3.5), and errors name the
selector that matched nothing or more than one node, an undefined prefix, a
node-type mismatch, or an unknown operation.

Every lane is gated by the round-trip property: `apply(a, generate(a, b))` is
equivalent to `b` under the format's canonical form, and `generate(a, a)` is an
empty patch. The JSON and YAML side runs seeded random document pairs; the XML
side runs a seeded random-XML generator and every ordered pair of the XML
fixture corpus. The format is detected from the file extension (`.json`,
`.yaml`/`.yml`, `.xml`) or set with `--format`, and the CLI carries it all:

```bash
canon patch a.json b.json            # RFC 6902 JSON Patch
canon patch a.json b.json --merge    # RFC 7396 merge patch
canon patch a.xml b.xml              # RFC 5261 XML diff document
canon apply a.json patch.json        # prints the canonical result
```

The per-format operation mapping tables and selector rules live in
`docs/features/patch.adoc` in the gem repository. The canon-rs Rust port
follows with the same surface (canon-rs#7).

## Where to read the releases

- [canon releases](https://github.com/moxml/canon/releases) ·
  [compare v0.3.139...v0.3.144](https://github.com/moxml/canon/compare/v0.3.139...v0.3.144)
- [canon-rs releases](https://github.com/moxml/canon-rs/releases) ·
  [canon-py](https://github.com/moxml/canon-py) ·
  [canon-ts](https://github.com/moxml/canon-ts)
- The [canon guide](/docs/canon) and the
  [docs source](https://github.com/moxml/canon/tree/main/docs)
- [RubyGems](https://rubygems.org/gems/canon) ·
  [crates.io](https://crates.io/crates/canon-rs)
- The companion note for the runtimes in the same week:
  [the moxml engine family](/blog/2026-12-25-the-moxml-engine-family)
