---
title: "canon joins moxml: canonical forms, digests and semantic comparison"
description: "canon — canonicalization, pretty-printing and semantic comparison for XML, HTML, JSON and YAML, with RSpec matchers and a Rust port — moves to the moxml organization as canon 0.3.140."
pubDate: 2026-12-25
author: the moxml team
tags:
  - release
  - canon
  - comparison
---

**canon** is now part of the moxml organization: the [moxml/canon](https://github.com/moxml/canon)
repository, released as **v0.3.140**. canon adds the layer above the model —
canonical forms, digests, and semantic comparison for XML, HTML, JSON and
YAML — and it runs on the moxml model itself.

```bash
gem install canon
```

## Canonicalize and digest

```ruby
require "canon"
require "canon/xml/c14n"

# W3C Canonical XML 1.1 across inclusive, exclusive and subset forms
Canon::Xml::C14n.canonicalize('<r b="2" a="1"/>')
# => "<r a=\"1\" b=\"2\"></r>"

# The canonical digest: lowercase SHA-256 of the canonical form
Canon.digest_xml('<r b="2" a="1"/>')
# => "c26e858d13007de4510422bd23a80bd7fd6bababd661a242586896ab2fae7023"

# Pretty-printing and sorted-key JSON/YAML
Canon.format('<root><b>2</b><a>1</a></root>', :xml)
Canon.format('{"b":2,"a":1}', :json)
```

## Compare meaning, not formatting

`Canon::Comparison.equivalent?` compares by expanded name — namespace URI plus
local name — so prefixes and formatting never affect the answer. Use match
profiles (`:strict`, `:spec_friendly`, `:rendered`, `:content_only`) for the
common policies, or the semantic tree diff (`diff_algorithm: :semantic`) to
find moved and renamed nodes:

```ruby
Canon::Comparison.equivalent?(
  '<root><a>1</a></root>',
  "<root>\n  <a>1</a>\n</root>",
)   # => true

result = Canon::Comparison.equivalent?(
  xml1, xml2, verbose: true, diff_algorithm: :semantic
)
result.equivalent?    # => false
result.operations     # => [INSERT, DELETE, UPDATE, MOVE, ...]
```

## RSpec matchers

```ruby
expect(actual).to be_xml_equivalent_to(expected)
expect(actual).to be_json_equivalent_to(expected)
expect(actual).to be_yaml_equivalent_to(expected)
expect(actual).to be_html_equivalent_to(expected)
```

There is a CLI too: `canon format input.xml --mode pretty` and
`canon diff file1.xml file2.xml --verbose`.

## Built on the moxml model

canon's XML runs on the leptris engine through moxml (Nokogiri is optional
and loaded only for HTML support and the raw `CANON_XML_BACKEND=nokogiri`
engine); JSON and YAML run on yeptris. From this release the comparison API
and the diff formatters run inside worker Ractors — each Ractor owns its
Context and the shared tables are published read-only.

The repository also carries **canon-rs**, the Rust port: canonical forms,
SHA-256 digests and canonical-equivalence comparison for XML, JSON (RFC 8785
JCS) and YAML.

- The [canon guide](/docs/canon) · the [docs source](https://github.com/moxml/canon/tree/main/docs)
- Source: [moxml/canon](https://github.com/moxml/canon) · [RubyGems](https://rubygems.org/gems/canon)
