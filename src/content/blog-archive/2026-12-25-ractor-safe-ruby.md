---
title: "Ractor-safe moxml and canon: parse, canonicalize and compare in worker Ractors"
description: "moxml 0.6.71 and canon 0.3.140 make the Ruby runtime — and the canon comparison and diff formatters — safe to drive from worker Ractors, with loud errors where an engine is not."
pubDate: 2026-12-25
author: the moxml team
tags:
  - release
  - ruby
  - ractor
---

Ruby's Ractors give you true parallelism with no shared mutable state — and
moxml and canon now work there. `moxml` 0.6.71 and `canon` 0.3.140 make the
runtime safe to drive from worker Ractors, along the two-store rule: global
read-only content is shared, per-Ractor state lives in a per-Ractor Context.

## moxml in a worker Ractor

Every piece of process-level state now follows the two-store rule:

- **Global read-only content** — constants and tables are made shareable at
  load; install-invariant probe verdicts, capabilities and node maps are
  computed once on the main Ractor and published as shareable values.
- **Per-Ractor state** — configuration snapshots, attachment registries,
  the entity registry's default and deprecation state stay per Ractor.
- **The adapter boundary** — `:leptris` and `:rexml` are the worker-safe
  adapters. A worker that selects `:nokogiri`, `:libxml` or `:oga` raises
  `Moxml::AdapterError` with the remedy, instead of failing inside the C
  extension.

```ruby
require "moxml"   # preloads the global content on the main Ractor

worker = Ractor.new do
  ctx = Moxml.new(:leptris)            # :leptris and :rexml are worker-safe
  doc = ctx.parse('<record id="1042"><name>Ada</name></record>')
  [doc.at_xpath("//record/name").text, Moxml::C14n.canonicalize(doc)]
end

worker.value
# => ["Ada", "<record id=\"1042\"><name>Ada</name></record>"]
```

```ruby
Ractor.new { Moxml.new(:nokogiri).parse("<a/>") }.value
# => Moxml::AdapterError: the :nokogiri adapter cannot run in a non-main
#    Ractor; use :leptris or :rexml
```

## canon in a worker Ractor

`canon` 0.3.140 carries the same split — the character maps, the comparison
and configuration tables, and the formatter list are published read-only;
the caches, the Rebaseliner's state and the config are per Ractor. The
comparison API and the diff formatters run in a worker and produce the same
answers as the main Ractor:

```ruby
require "canon"

result = Ractor.new do
  Canon::Comparison.equivalent?(
    "<root><a>1</a></root>", "<root>\n  <a>1</a>\n</root>"
  )
end.value
# => true

Ractor.new do
  r = Canon::Comparison.equivalent?(
    "<root><a>1</a></root>", "<root><a>2</a></root>", verbose: true
  )
  Canon::DiffFormatter.new(use_color: false)
    .format_comparison_result(r, "<root><a>1</a></root>", "<root><a>2</a></root>")
end.value
```

Worker XML on canon runs on the leptris engine via moxml; selecting the
Nokogiri engine in a worker raises `Canon::RactorUnsafeEngineError` naming
the worker-safe lane.

## Try it

- `gem install moxml -v 0.6.71` · `gem install canon -v 0.3.140`
- The Ruby guide: [moxml gem](/docs/ruby) · the [canon guide](/docs/canon)
- Source: [moxml-ruby](https://github.com/moxml/moxml-ruby) · [canon](https://github.com/moxml/canon)
