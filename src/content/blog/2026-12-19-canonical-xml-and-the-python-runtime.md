---
title: "Canonical XML, digests, and the Python runtime"
description: "moxml-rs 0.1.10 adds the C14N and canonical digest faces, moxml-ts 0.1.9 binds them, and the Python runtime ships on PyPI as moxml 0.1.0."
pubDate: 2026-12-19
author: the moxml team
tags:
  - release
  - c14n
  - python
---

Three releases land the same day, and they all carry one committed answer.

## moxml-rs 0.1.10 — canonical XML and the canonical digest

The Rust implementation grows the XML canonicalization face: inclusive
Canonical XML 1.0/1.1 serialization — namespace declarations and attributes
sorted per the spec, empty elements expanded, text and attribute escaping per
§2.4, comments dropped unless asked, processing instructions and document-level
prolog/epilog nodes kept in document order — and the lowercase SHA-256 digest
of that canonical form, the shape Ruby's `Canon.digest_xml` pins.

`Document::canonicalize`, `canonicalize_with`, `canonical_digest`,
`canonical_digest_with`; the wasm `DocumentFace` carries the same faces plus
the one-crossing `canonicalize_xml` / `canonical_digest_xml` helpers. The
vendored c14n conformance family is pinned against the Ruby moxml/canon
vectors.

The crate is on [crates.io](https://crates.io/crates/moxml) — `cargo add moxml`.

## moxml 0.1.9 — TypeScript

The TypeScript package rides the moxml-rs v0.1.10 pin and exposes the model
C14N and canonical digest faces (`canonicalizeXml`, `canonicalDigestXml`);
the c14n conformance family now runs through the model face as well as the
engine tier. And a failed `initEngine`/`initModel` is no longer memoized — a
runtime whose first auto-init had no wasm source can retry with a compiled
module (#47).

## moxml 0.1.0 — the Python runtime

The Python runtime is on [PyPI](https://pypi.org/project/moxml/): PyO3
bindings over moxml-rs. `parse`, `Document` (`to_xml`, `element_rows`,
`canonicalize`, `canonical_digest`, the node handle layer and builder), and
the model faces — `valid_lexical` / `lexical_names`, `Wildcard`,
`EntityRegistry`, `strict_admission_findings`. The vendored conformance
dataset drives all four model families the tier serves.

```
pip install moxml
```

## One model, every runtime

These are bindings, not re-implementations: the same model answers in
Ruby, Rust, Python and TypeScript, over the primary engines leptris (XML),
yeptris (YAML and JSON) and teptris (TOML), and the shared conformance
dataset pins the agreement row for row.

- [Python guide](/docs/python)
- [TypeScript guide](/docs/typescript)
- Source: [moxml-rs](https://github.com/moxml/moxml-rs), [moxml-ts](https://github.com/moxml/moxml-ts), [moxml-py](https://github.com/moxml/moxml-py)
