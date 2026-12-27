---
title: "Introducing moxml: one model for XML, JSON, TOML and YAML"
description: "moxml is the serializer engine for XML, JSON, TOML and YAML — one processing model over the leptris, yeptris and teptris engines, with runtimes for Ruby, Rust, Python, TypeScript and C."
pubDate: 2026-12-18
author: the moxml team
tags:
  - announcement
  - moxml
---

**moxml is the serializer engine for XML, JSON, TOML and YAML.**

One processing model owns the answers — document order, namespaces, result
semantics, serialization shapes, error shapes — and three primary engines
carry them: **leptris** for XML, **yeptris** for YAML and JSON, **teptris**
for TOML. Runtimes bring the same model to the languages programs live in:

| runtime | install | current release |
|---|---|---|
| Ruby | `gem install moxml` | v0.6.71 |
| Rust | `cargo add moxml` | v0.1.18 |
| Python | `pip install moxml` | v0.1.4 |
| TypeScript | `npm install @moxml/moxml` | v0.1.14 |
| C | — | on the roadmap |

## The problem: four formats, four dialects, no answer

Serialization formats are supposed to be interchange. In practice a program
that reads XML, JSON, TOML and YAML ends up with four different notions of
what the data is.

The differences are not in the syntax — everyone can parse a JSON object.
They are in the semantic questions that every parser answers for itself.
When two nodes are the same node. What document order means after a merge or
a move. How a namespace prefix resolves when the same prefix is bound twice.
What an absent attribute compares equal to. Whether an empty element and an
empty string are the same value. What `to_xml` emits: an attribute order, a
namespace declaration, a self-closing tag, a trailing newline. Which error a
malformed document raises, and whether it is the same error in every
language.

When each language library answers those questions differently, the
differences are indistinguishable from bugs. In a cross-language system —
a Ruby service that validates a document a Python consumer parses and a
TypeScript browser serializes again — they *are* bugs. The usual response
is to pick one library per language and accept that the implementations
agree only by convention, and only until the first upgrade.

moxml's response is different: settle every semantic question once, write
the answer down, and measure every engine and every runtime against it.

## One model, one committed answer

The moxml processing model owns the answer to every semantic question. It is
not a wrapper around a parser and it is not a language runtime; it is the
contract the engines and the runtimes are held to.

The contract covers:

- **node identity and document order** — what counts as the same node, and
  the order in which nodes are visited;
- **names, namespaces and prefixes** — how a qualified name resolves and
  which namespace it belongs to;
- **XPath 1.0 result semantics** — what a path returns, as a node set, a
  string, a number or a boolean;
- **serialization, canonicalization and digest shapes** — the exact bytes
  emitted, the canonical form, and how a digest is computed;
- **validation semantics and structured errors** — what a schema error
  looks like as data, not as a sentence;
- **an error taxonomy** — the named errors a runtime raises.

The model is living and versioned: what is fixed is its authority, not its
contents. When the model changes, the change is made in the model first and
every runtime converges to it. A question that has no answer in the model is
a model gap to be settled — not something each runtime gets to decide.

Nothing about the model is a language-specific convention. The same answer
must hold in Ruby, in Rust, in Python, in TypeScript and in C. That is what
"equivalence is to the model" means: two engines that agree with each other
can both be wrong; the model is what settles it.

## The engines: leptris, yeptris, teptris

The work of parsing, querying, serializing, canonicalizing and validating
is done by three engines. They share a lineage and an interface style, and
each owns one part of the format world:

| engine | format | owns |
|---|---|---|
| **leptris** | XML | parsing, XPath 1.0, XSLT, XQuery, canonicalization, HTML modes |
| **yeptris** | YAML, JSON | YAML 1.2 parsing/writing/streaming, the JSON syntax |
| **teptris** | TOML | TOML 1.1 (strict superset of 1.0) parsing and emission |

Each is a pure C engine with zero required runtime dependencies and a stable
C ABI — a pool-based memory model, opaque handles, and binding repositories
for every language moxml reaches. The bindings ship the compiled engine
bundled per platform (native libraries or WebAssembly), so installing a
binding needs no extra setup: no system library to find, no compiler to run,
no version to match.

The division of work is deliberate. The engine does the heavy work —
tokenizing, parsing, querying, writing. The model decides what every
observable result means. Which engine runs is a deployment decision, never
an API decision: a program written against one runtime produces the same
observable outcome on every other, whichever engine is underneath.

moxml does not parse XML, YAML, JSON or TOML itself. It owns the single
committed answer to every semantic question — document order, namespaces,
XPath result semantics, serialization shapes, canonicalization, validation,
the error taxonomy — and the runtimes carry that answer to the languages
programs live in.

## The runtimes

There is no per-language dialect and no per-parser surprise. Every runtime
binds the same model over the same primary engines, and a runtime is judged
by the same conformance rows as every other.

- **Ruby** — the `moxml` gem, with leptris as the primary adapter. The
  reference implementation of the model and the home of the processing-model
  specification.
- **Rust** — the `moxml` crate: the model and the document layer.
- **Python** — `moxml`, built over PyO3.
- **TypeScript** — `@moxml/moxml`, compiled to WebAssembly.
- **C** — the C library with a stable C ABI, on the roadmap.

Each runtime installs from its own registry — `gem install moxml`,
`cargo add moxml`, `pip install moxml`, `npm install @moxml/moxml` — and
then behaves the same:

```ruby
require "moxml"

doc = Moxml.new(:leptris).parse('<record id="1042"><name>Ada</name></record>')
doc.at_xpath("//record").text   # => "Ada"
doc.to_xml
```

The same document, read in the other runtimes, produces the same node, the
same text and the same serialized bytes. That is not a convention among
four ports; it is the definition of the product.

## The formats: syntax is not a dialect

Four formats land on the same model over their primary engines — XML on
leptris, YAML and JSON on yeptris, TOML on teptris. Adding a format does
not add a second set of semantics. It adds a syntax that its engine can
read and write over the model every runtime already implements.

The four are:

- **XML** — the object model, document order, namespaces, XPath 1.0,
  canonicalization and schema semantics.
- **JSON** — the JSON syntax over the same committed answers for parse and
  serialize.
- **TOML** — tables, arrays and datetimes carried by the same model; one
  TOML document model.
- **YAML** — anchors, tags and streams — one answer for every runtime.

Where a format cannot express a concept the model has, the degradation is
defined and named; it does not silently change the answer. A serialization
that cannot carry a construct reports that in the model's terms, rather than
dropping it or inventing a format-specific exception.

## The conformance dataset

A model with several implementations drifts within a year unless the model
is executable. moxml makes it executable with a shared conformance dataset:
the answers as data, identical fixtures and expected outcomes, run against
every runtime.

The current dataset (schema 5) has **177 cases across seven families**:

| family | cases | face |
|---|---|---|
| builtin lexical | 81 | builtin lexical validation |
| XSD regex translation | 21 | XSD regex translation |
| schema wildcards | 24 | wildcard coverage and exclusion |
| entity registry | 11 | entity declaration and registry |
| serialization | 20 | parse and serialize |
| c14n | 14 | canonicalization |
| XSD structural | 6 | structural schema validation |

The suite is the executable contract. A mismatch on any row is a model
finding, not a dialect difference. The Ruby runner is `moxml-testsuite`;
the cross-language runners mirror the rows per implementation, and known
engine differences are recorded in the divergence register.

One rule deserves its own sentence: **the contract is one-directional**.
An engine that cannot evaluate a construct stays silent — it under-reports.
It never produces a different answer. "Answered wrong" and "answered
differently per engine" are both failures; the suite pins both. This is the
"loud, never silent" promise as a machine-checked rule: where a capability
is missing, the runtime raises a named error; where two engines genuinely
diverge, the divergence is registered and documented, never left to be
discovered by a user.

## The name and the mark

The mark is **four strokes, one M**. Each stroke is a serialization format
in its own colour: XML in magenta, JSON in violet, TOML in azure, YAML in
cyan. Together they draw a single M — the letter of the name, and the model
that carries all four formats through one representation. Where the strokes
meet sits a paper-coloured node: the model itself, the point every format
passes through.

The name began as the XML processing model: the single committed answer to
the semantic questions behind a Ruby XML facade — node identity, document
order, namespaces, XPath 1.0 result semantics, serialization,
canonicalization, validation. It has grown into the serializer engine for
XML, JSON, TOML and YAML. The name stayed because the idea stayed: one
model, many syntaxes, every runtime.

## canon: comparison on the model

The model answers what a document is. The question a program asks next is
whether two documents are the same. **canon**, now part of the moxml
organisation, is that layer: canonical forms, digests and semantic
comparison for XML, HTML, JSON and YAML, built on the moxml model itself.

```ruby
require "canon"
require "canon/xml/c14n"

# W3C Canonical XML 1.1 across inclusive, exclusive and subset forms
Canon::Xml::C14n.canonicalize('<r b="2" a="1"/>')
# => "<r a=\"1\" b=\"2\"></r>"

Canon.digest_xml('<r b="2" a="1"/>')
# => "c26e858d13007de4510422bd23a80bd7fd6bababd661a242586896ab2fae7023"
```

Comparison is by expanded name — namespace URI plus local name — so
prefixes and formatting never affect the answer. Match profiles (`:strict`,
`:spec_friendly`, `:rendered`, `:content_only`) cover the common policies,
and the semantic tree diff (`diff_algorithm: :semantic`) finds moved and
renamed nodes. RSpec matchers — `be_xml_equivalent_to`,
`be_json_equivalent_to`, `be_yaml_equivalent_to` — put the comparison in
tests, and a CLI (`canon format`, `canon diff`) puts it on the command line.
canon runs on the leptris engine through moxml (with Nokogiri optional for
HTML and as a raw engine), and its comparison API runs inside worker
Ractors: each Ractor owns its Context, and the shared tables are published
read-only. canon ships as a Ruby gem, with Rust, Python and TypeScript
ports.

## What you get

- **Four formats, one model** — XML, JSON, TOML and YAML share the same
  semantic contract.
- **Native engines** — leptris, yeptris and teptris ship as gems, crates,
  npm packages and wheels; the runtimes are bindings over the same engine
  family.
- **Loud, never silent** — where an engine cannot answer, it fails with a
  named error; an engine divergence is a registered, documented finding.
- **An executable contract** — 177 conformance cases across seven families
  keep every runtime on the same answer.
- **One answer, every language** — Ruby, Rust, Python, TypeScript, and C on
  the roadmap.

## Who moxml is for

moxml is for programs that exchange documents across languages and cannot
afford two answers to the same question: serializers, linters, validators,
document pipelines and interoperability tests. If a Ruby service, a Rust
engine, a Python worker and a TypeScript front end all touch the same XML
or YAML, the model is the part you test once instead of four times. If you
maintain a parser or a validator, the conformance dataset is the contract
you can certify against.

## Status: early, and honest about it

moxml is young. The Ruby gem is at 0.6.x, the Rust crate at 0.1.x, the
Python and TypeScript packages at 0.1.x, and the C runtime is on the
roadmap. The conformance dataset, the divergence register and the per-runtime
docs are public; the model is versioned and changes are made in the model
first.

What exists today is the foundation: the processing model, the three
engines, four runtimes, the shared conformance corpus, and canon on top.
What comes next is more rows in the corpus, more surfaces (source spans, XSD
validation, HTML on the model) and the remaining runtimes. The work of
settling a semantic question does not go away because a feature is missing —
the model makes it visible instead.

The fifth runtime is the one that multiplies the other four. The C library
will bind the engines through a stable C ABI, so C programs get the same
serializer engine and the same committed answers as the language runtimes; no
header or package is published yet. A C ABI is the widest interoperation
boundary there is — every language that speaks C can bind it, and systems code
can embed it without a runtime — which is what makes it the natural substrate
for runtimes that do not exist yet.

Two documents are worth reading next to this post, because they are how the
model is held rather than described. The normative contract is the
[processing model](https://github.com/moxml/moxml-ruby/blob/main/docs/_references/processing-model.adoc)
in the moxml repository, pinned as executable expectations in the consistency
suite — what is fixed about it is its authority, not its contents. And the
[divergence register](https://github.com/moxml/moxml-ruby/blob/main/docs/_pages/divergences.adoc)
is where known engine differences are written down, so a difference met in
production is a documented finding rather than a surprise.

## Start here

- [Getting started](/docs/getting-started) — install a runtime and parse
  your first document.
- [The formats](/docs/formats) and [the engines](/docs/engines).
- [Architecture](/docs/architecture) — the engine, the model, and the
  runtimes.
- [Conformance](/docs/conformance) — the shared dataset that pins them
  together.
- The runtimes: [Ruby](/docs/ruby), [Rust](/docs/rust),
  [TypeScript](/docs/typescript), [Python](/docs/python), [C](/docs/c).
- canon: [the canon guide](/docs/canon).
- Source: [github.com/moxml](https://github.com/moxml).
