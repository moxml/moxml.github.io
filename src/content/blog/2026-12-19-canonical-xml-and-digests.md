---
title: "Canonical XML and digests, in every runtime"
description: "moxml-rs 0.1.10 lands inclusive C14N 1.0/1.1 and the canonical SHA-256 digest; moxml-ts 0.1.9 and the new Python runtime bind the same faces."
pubDate: 2026-12-19
author: the moxml team
tags:
  - release
  - c14n
  - rust
  - typescript
  - python
---

Signatures and caches need one thing from an XML stack: the same document must produce the same bytes, every time, on every runtime. moxml now answers that with a canonical XML face and a canonical digest, pinned by the shared conformance dataset.

## What's new: Canonical XML 1.0 and 1.1

moxml-rs 0.1.10 adds inclusive Canonical XML serialization and the lowercase SHA-256 digest of the canonical form:

- namespace declarations and attributes sorted per the spec
- empty elements expanded
- text and attribute escaping per §2.4
- comments dropped unless explicitly requested
- processing instructions and document-level prolog/epilog nodes kept in document order

The Rust face:

```rust
use moxml::Document;

let doc = Document::parse("<note xml:space=\"preserve\"><to>Ada</to></note>")?;
let canonical = doc.canonicalize()?;              // inclusive C14N 1.0
let digest = doc.canonical_digest()?;             // lowercase SHA-256

println!("{canonical}");
println!("{digest}");
```

`Document::canonicalize`, `canonicalize_with`, `canonical_digest` and `canonical_digest_with` cover the comment-inclusive and parameterized shapes.

## The same faces in TypeScript

moxml-ts 0.1.9 rides the moxml-rs v0.1.10 pin and exposes the model faces:

```ts
import { parse } from "moxml";

const doc = parse("<note><to>Ada</to></note>");
const canonical = doc.canonicalizeXml();
const digest = doc.canonicalDigestXml();
```

The wasm `DocumentFace` carries the same faces plus one-crossing `canonicalizeXml` / `canonicalDigestXml` helpers. A failed `initEngine` / `initModel` is no longer memoized, so a runtime whose first auto-init had no wasm source can retry with a compiled module.

## And in Python

The Python runtime ships with the same model faces:

```python
from moxml import parse

doc = parse("<note><to>Ada</to></note>")
print(doc.canonical_digest())
```

## Pinned, not asserted

The vendored c14n conformance family runs through the model face as well as the engine tier, and the Ruby moxml/canon vectors are the reference. That is the point: canonicalization is a wire contract, and a digest that differs by one byte is a different document.

> **Why it matters:** if you hash XML for caching, signing or deduplication, you can move the work between Ruby, Rust, Python and TypeScript without re-validating every consumer.

## Upgrade

- Rust: `cargo add moxml` (0.1.10)
- TypeScript: `npm install moxml@0.1.9`
- Python: `pip install moxml`

Read the [conformance guide](/docs/conformance) and the [Ruby runtime guide](/docs/ruby) for the model-level faces.
