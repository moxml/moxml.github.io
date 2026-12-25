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

## One answer, every language

There is no per-language dialect and no per-parser surprise. Every semantic
question is settled once in the processing model, then pinned as executable
expectations: the shared conformance dataset — 177 cases across seven
families — drives each runtime row for row.

```ruby
require "moxml"

doc = Moxml.new(:leptris).parse('<record id="1042"><name>Ada</name></record>')
doc.at_xpath("//record").text   # => "Ada"
doc.to_xml
```

## What you get

- **Four formats, one model** — XML, JSON, TOML and YAML share the same
  semantic contract.
- **Native engines** — leptris, yeptris and teptris ship as gems, crates,
  npm packages and wheels; the runtimes are bindings over the same engine
  family.
- **Loud, never silent** — where an engine cannot answer, it fails with a
  named error; an engine divergence is a registered, documented finding.

## Start here

- [Getting started](/docs/getting-started) — install a runtime and parse
  your first document.
- [The formats](/docs/formats) and [the engines](/docs/engines).
- The runtimes: [Ruby](/docs/ruby), [Rust](/docs/rust),
  [TypeScript](/docs/typescript), [Python](/docs/python), [C](/docs/c).
- Source: [github.com/moxml](https://github.com/moxml).
