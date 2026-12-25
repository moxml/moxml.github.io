---
title: "The Python runtime ships: moxml 0.1.0 on PyPI"
description: "Parse, query, canonicalize and build XML in Python with the moxml model — PyO3 bindings over moxml-rs, driven by the shared conformance dataset."
pubDate: 2026-12-19
author: the moxml team
tags:
  - release
  - python
---

The Python runtime is live: `pip install moxml`. It is not a reimplementation — it is PyO3 over moxml-rs, so the answers are the same ones Ruby, Rust and TypeScript give.

## Install

```bash
pip install moxml
```

## Parse and inspect

```python
from moxml import parse

doc = parse("<catalog><book id=\"1\"><title>Distributed Systems</title></book></catalog>")

print(doc.root.name)             # catalog
print(doc.element_rows()[0])     # the book row
print(doc.to_xml())
```

`Document` exposes `to_xml`, `element_rows`, the node-handle layer and the builder. The model faces sit beside it:

- `valid_lexical` / `lexical_names`
- `Wildcard`
- `EntityRegistry`
- `strict_admission_findings`

## Canonicalize and digest

The C14N and canonical digest faces are the same ones that landed in moxml-rs 0.1.10:

```python
doc = parse("<note><to>Ada</to></note>")
print(doc.canonicalize())
print(doc.canonical_digest())
```

That makes Python a first-class participant in the canonical-XML contract: hash a document in Python, verify it in Ruby or Rust.

## Built on the conformance dataset

The vendored conformance dataset drives all four model families the Python tier serves. A Python answer that drifts from the model fails the suite, not a consumer.

> **Why it matters:** teams that keep document processing in Python can adopt the same model and digests as the rest of the stack, without maintaining a separate parser dialect.

## Learn more

- [Python guide](/docs/python)
- [Canonical XML and digests](/blog/2026-12-19-canonical-xml-and-digests/)
- Source: [moxml-py](https://github.com/moxml/moxml-py) and [moxml-rs](https://github.com/moxml/moxml-rs)
