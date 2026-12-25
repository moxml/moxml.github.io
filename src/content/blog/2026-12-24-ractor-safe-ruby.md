---
title: "Ractor-safe Ruby: moxml 0.6.71"
description: "The Ruby gem now separates shared read-only global content from per-Ractor Context state, so non-main Ractors can parse and serialize without autoload races or worker finalizers."
pubDate: 2026-12-24
author: the moxml team
tags:
  - release
  - ruby
  - ractor
---

Ruby's Ractors promise parallelism without a GVL, but a document library has to earn it. moxml 0.6.71 is the first release where the Ruby gem is safe to use from non-main Ractors — and where the remaining boundaries are named.

## What changed

moxml now splits its state along the only line Ruby's Ractor model allows:

- **Shared, read-only global content.** Library code, constant tables and install-invariant probe verdicts load once on the main Ractor and are published shareable. Workers read them; they never trigger autoload or `require`.
- **Per-Ractor Context state.** Configuration, entity data, wrapper registries and attachment registries stay in the Ractor that owns the document. A worker's `Config.default` is its own.
- **Adapter capability is explicit.** Only `:leptris` and `:rexml` can run in a non-main Ractor. Asking for nokogiri, libxml or oga in a worker raises `Moxml::AdapterError` instead of leaking a raw `Ractor::UnsafeError`.
- **No GC finalizers in workers.** `ObjectSpace.define_finalizer` from a non-main Ractor corrupts the Ruby heap on 3.3/3.4. Attachment registries key by `WeakKeyMap` in workers, and lazy XPath results materialize eagerly instead of deferring an FFI free to a finalizer.
- **Loud failures instead of silent corruption.** `Node#freeze` — and therefore `Ractor.make_shareable` on a document — raises `Moxml::Error` instead of half-freezing the tree.

## Use it

```ruby
require "moxml"

# Warm the main Ractor: loads the adapter and publishes global content.
Moxml.parse("<warm/>")

workers = 8.times.map do |i|
  Ractor.new(i) do |index|
    doc = Moxml.parse(%Q(<r><a id="#{index}">té</a></r>))
    doc.root.to_xml(encoding: "US-ASCII")
  end
end

workers.each { |worker| worker.take }
```

Share the serialized string between Ractors, not the document. A Moxml document is mutable Context state; its XML string is the shareable artifact.

## Known boundaries

- Ruby 3.3 and 3.4 can corrupt the heap when one `Regexp` object is shared across concurrent Ractors. That is a Ruby runtime issue, tracked in [moxml-ruby#781](https://github.com/moxml/moxml-ruby/issues/781); the Ruby 4.0 and 4.1 Ractor safety lanes are clean.
- Non-UTF-8 serialization in Ruby 3.3 workers still races the encoding transcoder. US-ASCII output is built without the transcoder; other encodings are tracked in [#772](https://github.com/moxml/moxml-ruby/issues/772).

> **Why it matters:** a Ractor pool can parse and serialize documents in parallel today on Ruby 4.0+, with the adapter boundary and the remaining Ruby bugs stated up front.

## Upgrade

```ruby
gem "moxml", "~> 0.6.71"
```

No code changes required. Read the [thread-safety guide](/docs/thread-safety) and the [Ruby runtime guide](/docs/ruby) for the full contract.
