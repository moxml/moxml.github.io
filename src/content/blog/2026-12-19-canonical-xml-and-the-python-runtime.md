---
title: "Canonical XML, canonical digests, and the Python runtime"
description: "moxml-rs 0.1.10 adds W3C Canonical XML 1.1 and the canonical SHA-256 digest; moxml-ts 0.1.9 binds the faces and Python ships as moxml 0.1.0 on PyPI."
pubDate: 2026-12-19
author: the moxml team
tags:
  - release
  - c14n
  - python
---

Three releases land the same day, and they carry one committed answer:
the canonical form of a document — and its digest — is the same from any
runtime.

## Canonical XML and the canonical digest

`moxml-rs` 0.1.10 adds the XML canonicalization face to the Rust crate:

- **Inclusive Canonical XML 1.0/1.1** — namespace declarations and attributes
  sorted per the spec, empty elements expanded, text and attribute escaping
  per §2.4, comments dropped unless asked, processing instructions and
  document-level prolog/epilog nodes kept in document order.
- **The canonical digest** — the lowercase SHA-256 of the canonical form.

```rust
use moxml::c14n::{canonical_digest_xml, canonicalize_xml, CanonicalizeOptions};

let opts = CanonicalizeOptions::default();
let canonical = canonicalize_xml(b"<r b=\"2\" a=\"1\"/>", &opts)?;
// => "<r a=\"1\" b=\"2\"></r>"

let digest = canonical_digest_xml(b"<r b=\"2\" a=\"1\"/>", &opts)?;
// => "c26e858d13007de4510422bd23a80bd7fd6bababd661a242586896ab2fae7023"
```

On a parsed document, the same faces are `Document::canonicalize`,
`canonicalize_with`, `canonical_digest` and `canonical_digest_with`. The
digest is the shape Ruby's `Canon.digest_xml` pins — a SHA-256 of the
canonical form, no encoding, no prefix.

The TypeScript package (`@moxml/moxml` 0.1.9) exposes the model faces as
`canonicalizeXml` and `canonicalDigestXml`:

```ts
import { canonicalizeXml, canonicalDigestXml } from "@moxml/moxml";

canonicalizeXml('<r b="2" a="1"/>');      // '<r a="1" b="2"></r>'
canonicalDigestXml('<r b="2" a="1"/>');   // 'c26e858d…'
```

And the new Python runtime (below) carries the same pair:
`canonicalize_xml`, `canonical_digest_xml`, plus `Document.canonicalize()`
and `Document.canonical_digest()`.

**Exclusive C14N 1.0** arrives in `moxml-rs` 0.1.15:
`canonicalize_exclusive` / `canonicalize_exclusive_xml` and
`Document::canonicalize_exclusive` / `canonicalize_exclusive_with` render
only visibly-utilized namespaces, with the optional inclusive prefix list
(`#default` included).

All of it is pinned against the Ruby moxml/canon vectors by the vendored
c14n conformance family.

## moxml 0.1.0 — the Python runtime

The Python runtime is on [PyPI](https://pypi.org/project/moxml/) as `moxml
0.1.0`: PyO3 bindings over the moxml-rs model crate.

```bash
pip install moxml
```

```python
from moxml import parse, canonicalize_xml, canonical_digest_xml

doc = parse('<record id="1042"><name>Ada</name></record>')
print(doc.to_xml())

canonicalize_xml('<r b="2" a="1"/>')      # '<r a="1" b="2"></r>'
canonical_digest_xml('<r b="2" a="1"/>')  # lowercase SHA-256
```

The package exposes `parse`, `Document` (`to_xml`, `element_rows`,
`canonicalize`, `canonical_digest`, node handles and builder) and the model
faces — `valid_lexical` / `lexical_names`, `Wildcard`, `EntityRegistry`,
`strict_admission_findings`. The vendored conformance dataset drives all
four model families the tier serves.

## One model, every runtime

These are bindings, not re-implementations: the same model answers in
Ruby, Rust, Python and TypeScript, over the primary engines leptris (XML),
yeptris (YAML and JSON) and teptris (TOML).

- [Canonical XML guide](/docs/rust) and [the Python guide](/docs/python)
- [TypeScript guide](/docs/typescript)
- Source: [moxml-rs](https://github.com/moxml/moxml-rs), [moxml-ts](https://github.com/moxml/moxml-ts), [moxml-py](https://github.com/moxml/moxml-py)
