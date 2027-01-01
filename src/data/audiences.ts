export interface Audience {
  slug: string;
  eyebrow: string;
  title: string;
  lede: string;
  who: string;
  stakes: string;
  canonFits: string[];
  shipped: string;
  useCases: string[];
  proofs: { label: string; href: string }[];
  track?: { label: string; href: string };
}

export const AUDIENCES: Audience[] = [
  {
    slug: 'standards-bodies',
    eyebrow: 'Standards bodies & publishers',
    title: 'Publish standards that verify byte for byte',
    lede: 'Standards bodies, national committees and technical publishers ship documents that are validated, transformed, signed and archived for decades. The same bytes must verify in every tool and every language.',
    who: 'ISO/IEC, NISO and national standards committees; JATS/NISO STS/DocBook/DITA publishers; standards tooling built on Metanorma and XSLT.',
    stakes: 'A schema failure or a canonicalization drift breaks a published standard, a digital signature or an archive record — and the defect surfaces years later, in another implementation.',
    canonFits: [
      'C14N 1.0/1.1, Exclusive C14N and subset canonical XML plus HTML canonical form, pinned to W3C suites and byte-identical across Ruby, Rust, Python, TypeScript and the C ABI.',
      'Canonical digests, streaming digests and directory-tree digests for archives and deliverables.',
      'Semantic diff (move/rename detection, keyed alignment, word-level spans), redline HTML reports and three-way structural merge for XML/HTML/JSON/YAML.',
      'RFC 6902/7396/5261 patches and TOML patches; OOXML/ODF/EPUB package digest and part diff.',
      'XMLDSig/XAdES preimages, RFC 7638 JWK thumbprints, JWS signing input and agent-payload vectors.',
    ],
    shipped:
      'canon 0.3.157 on RubyGems · canon-rs 0.1.13 on crates.io · moxml-canon 0.1.4 on PyPI · @moxml/canon 0.1.0 on npm · C ABI and WASI archives on canon-rs releases.',
    useCases: ['standards-publishing', 'polyglot-parity', 'signed-documents'],
    proofs: [
      { label: 'Conformance matrix', href: '/reports' },
      { label: 'canon canonical forms', href: '/docs/canon/canonical-forms' },
      { label: 'canon patch and merge', href: '/docs/canon/patch-and-merge' },
      { label: 'Trust and evidence', href: '/trust' },
    ],
    track: { label: 'Agentic signing and receipt toolkit', href: 'https://github.com/moxml/canon/issues/517' },
  },
  {
    slug: 'finance-tax',
    eyebrow: 'Finance, tax & e-invoicing platforms',
    title: 'Make 2027 e-invoicing mandates a deterministic pipeline',
    lede: 'Germany, Slovakia and Poland enforce structured e-invoicing in January 2027, France follows in September, and EN 16931-1:2026 opens a dual-version window from October 2027. Finance platforms need canonical bytes, semantic comparison and auditable validation across all of it.',
    who: 'E-invoicing and billing platforms, accounts-payable automation, tax-compliance teams, Peppol access points and ERP integration vendors.',
    stakes: 'Invoices are legal documents. A rounding drift, a changed VAT line or a non-deterministic digest can break clearance, break an e-seal, or trigger penalties on a statutory deadline.',
    canonFits: [
      'Canon::Profiles::Einvoice: UBL 2.1 Invoice/CreditNote and UN/CEFACT CII profiles, canonical form and digest, line-ID faceted comparison with exact decimal arithmetic, validation-result ingestion and batch/tree digests.',
      'EN 16931 2017-to-2026 migration checklist and Factur-X guideline detection.',
      'Structured three-way merge for XML/HTML/JSON/YAML and XML/HTML structural merge with identity attributes.',
      'XMLDSig/XAdES canonical preimages and C14N across five runtimes so sender and receiver recompute the same bytes.',
    ],
    shipped:
      'canon 0.3.157 (EN 16931 profiles, keyed matching, near-linear semantic diff) · canon-rs 0.1.13 (XML/HTML merge, TOML, multi-document) · moxml-canon 0.1.4 · @moxml/canon 0.1.0.',
    useCases: ['financial-documents', 'multi-format', 'signed-documents'],
    proofs: [
      { label: 'E-invoicing reference', href: 'https://github.com/moxml/canon/blob/main/docs/_references/e-invoicing.adoc' },
      { label: 'canon compare and diff', href: '/docs/canon/compare-and-diff' },
      { label: 'canon digests and streaming', href: '/docs/canon/digests-and-streaming' },
    ],
    track: { label: 'E-invoicing 2026–2028 mandate profiles (canon#519)', href: 'https://github.com/moxml/canon/issues/519' },
  },
  {
    slug: 'legal-contracts',
    eyebrow: 'Legal ops & contract teams',
    title: 'Deterministic redlines you can audit and automate',
    lede: 'Contract review is being rebuilt around deterministic engines plus AI explanation layers. Legal teams and legal-tech builders need word-level, clause-aware, reproducible differences — not model guesses — with an open contract they can embed in their own stack.',
    who: 'Legal ops and contract lifecycle teams, legal-tech platforms, procurement and compliance functions, and document-automation engineers.',
    stakes: 'A missed clause change or an unexplainable redline is a commercial and compliance liability. Reviewers need evidence of what changed, where, and why — and a diff that is identical on every run.',
    canonFits: [
      'Semantic tree diff with move/rename detection, keyed matching (match_by) and near-linear scaling; DOM comparator profiles for rendered vs strict comparison.',
      'Word-level spans (Canon::Redline::MarkSet) and the word-level redline HTML report.',
      'Canon explain: structured summaries of what changed and why.',
      'Structural three-way merge with conflict styles and a git merge driver for XML/HTML/JSON/YAML.',
      'OOXML/ODF/EPUB package digest and semantic part diff; agent-payload and signing helpers for verifiable outputs.',
    ],
    shipped:
      'canon 0.3.157 (keyed matching, near-linear semantic diff, word-level spans, explain, package formats, redline report).',
    useCases: ['contract-redline', 'signed-documents', 'multi-format'],
    proofs: [
      { label: 'canon compare and diff', href: '/docs/canon/compare-and-diff' },
      { label: 'canon signing and verification', href: '/docs/canon/signing-and-verification' },
      { label: 'Field board', href: 'https://github.com/moxml/canon/blob/main/docs/_references/field-board.adoc' },
    ],
    track: { label: 'Office and legal redline parity (canon#520)', href: 'https://github.com/moxml/canon/issues/520' },
  },
  {
    slug: 'ai-platforms',
    eyebrow: 'AI & agent platform teams',
    title: 'The deterministic contract under agentic systems',
    lede: 'Agents and AI pipelines sign, verify and exchange structured payloads over MCP, A2A and SCITT. Every one of those profiles starts with a canonical preimage — JCS, deterministic CBOR or RDFC-1.0 — and fails silently when two runtimes disagree.',
    who: 'Agent platform and infrastructure teams, MCP and A2A implementers, verifiable-credential issuers, AI governance and audit teams.',
    stakes: 'A signature over a non-canonical payload verifies on the signer and fails at the verifier; a non-deterministic audit record cannot be replayed; EU AI Act high-risk record-keeping obligations begin 2 December 2027.',
    canonFits: [
      'RFC 8785 JCS / OSTER TS 1000, deterministic CBOR (RFC 8949 §4.2.1), RDFC-1.0 and JSON-LD 1.1 expansion to RDFC-1.0 — with byte-exact parity across five runtimes.',
      'Agent payload helpers: RFC 7638 JWK thumbprints, RFC 7515 JWS signing input and vendored conformance vectors for A2A, VERNOT, x402, SCITT and C2PA-style payloads.',
      'Hazard limits: bounded work budgets and parse limits against RDFC/JSON-LD poison graphs and hostile XML (DOCTYPE off by default, entity and depth caps).',
      'Streaming canonical digest and equivalence for gigabyte-scale logs and payload archives.',
    ],
    shipped:
      'canon 0.3.157 · canon-rs 0.1.13 (CBOR, RDFC-1.0, JSON-LD, agent payloads, deterministic CBOR) · canon-py 0.1.4 · @moxml/canon 0.1.0.',
    useCases: ['ai-agent-pipelines', 'signed-documents', 'polyglot-parity'],
    proofs: [
      { label: 'Agent payload canonicalization', href: 'https://github.com/moxml/canon/blob/main/docs/_references/agent-payload-canonicalization.adoc' },
      { label: 'canon signing and verification', href: '/docs/canon/signing-and-verification' },
      { label: 'Hazard limits', href: 'https://github.com/moxml/canon/blob/main/docs/_references/hazard-limits.adoc' },
    ],
    track: { label: 'Agentic signing and verifiable payload toolkit (canon#517)', href: 'https://github.com/moxml/canon/issues/517' },
  },
  {
    slug: 'platform-engineering',
    eyebrow: 'Platform & DevOps engineering',
    title: 'Structured-data gates that belong in CI',
    lede: 'Platform teams need XML, HTML, JSON, YAML and TOML changes to be reviewable, mergeable and gated in the same pipelines as code: deterministic output, actionable diffs, exit codes and SARIF — with no language lock-in.',
    who: 'Platform engineering, DevEx, CI/CD and infrastructure teams; organisations standardising structured-data tooling across polyglot services.',
    stakes: 'Configuration and document drift escapes review when diffs are textual and tools are per-language. Merge conflicts in structured files stall releases and hide semantic changes.',
    canonFits: [
      'CLI 2.0: canon format, diff, patch, merge, digest, explain and serve, with unified/JSON/SARIF output, --exit-code, --check and recursive modes.',
      'GitHub Action and pre-commit hooks; git merge driver and diff textconv recipes; canon serve for an HTTP review service.',
      'Structural three-way merge for JSON/YAML/XML/HTML and TOML patch lanes; streaming digests and directory-tree digests for artefact gates.',
      'Five runtime surfaces (Ruby gem, Rust crate, Python wheels, npm @moxml/canon, C ABI/WASI) from one contract.',
    ],
    shipped:
      'canon 0.3.157 · canon-rs 0.1.13 · moxml-canon 0.1.4 · @moxml/canon 0.1.0 · canon-c archives and canon-wasi.',
    useCases: ['platform-ci', 'multi-format', 'polyglot-parity'],
    proofs: [
      { label: 'CI integration guide', href: 'https://github.com/moxml/canon/blob/main/docs/guides/ci-integration.adoc' },
      { label: 'CLI reference', href: 'https://github.com/moxml/canon/blob/main/docs/reference/cli-options.adoc' },
      { label: 'canon runtimes', href: '/docs/canon/runtimes' },
    ],
    track: { label: 'Schema and data-contract compatibility diff (canon#522)', href: 'https://github.com/moxml/canon/issues/522' },
  },
  {
    slug: 'data-api-platforms',
    eyebrow: 'Data & API platform teams',
    title: 'One canonical contract for multi-format data',
    lede: 'API, data and event platforms juggle XML, JSON, YAML, TOML, CBOR, JSON Lines and RDF. Canonicalisation, diff and merge should not depend on which runtime or which format the pipeline happens to use.',
    who: 'API platform, data engineering and integration teams; event-driven platforms using JSON Lines or CBOR; semantic-web and knowledge-graph pipelines using RDFC-1.0 and JSON-LD.',
    stakes: 'Cross-format drift breaks signatures, deduplication and audits. Re-keying or re-serialising data changes hashes and turns equivalent documents into noise.',
    canonFits: [
      'Canonical forms for JSON (JCS), YAML (key-sorted), TOML 1.1, JSON Lines/NDJSON, YAML multi-document, CBOR (RFC 8949 §4.2.1) and RDFC-1.0.',
      'JSON-LD 1.1 expansion to RDFC-1.0 canonical N-Quads; JSON/YAML semantic diff and merge; RFC 6902/7396 patches.',
      'Cross-runtime identity corpus and parity matrix: the same digest from Ruby, Rust, Python, TypeScript and the C ABI.',
      'Streaming canonical output and digest for bounded-memory pipelines.',
    ],
    shipped:
      'canon 0.3.157 · canon-rs 0.1.13 · moxml-canon 0.1.4 · @moxml/canon 0.1.0.',
    useCases: ['multi-format', 'polyglot-parity', 'platform-ci'],
    proofs: [
      { label: 'canon canonical forms', href: '/docs/canon/canonical-forms' },
      { label: 'Parity matrix', href: 'https://github.com/moxml/canon/blob/main/docs/_references/parity-matrix.adoc' },
      { label: 'Conformance reports', href: '/reports' },
    ],
    track: { label: 'CBOR-LD 1.0 and JSON-LD 1.2 readiness (canon#518)', href: 'https://github.com/moxml/canon/issues/518' },
  },
];

export interface CanonPillar {
  eyebrow: string;
  title: string;
  body: string;
  links: { label: string; href: string }[];
}

export const CANON_PILLARS: CanonPillar[] = [
  {
    eyebrow: 'Canonical forms',
    title: 'One byte-exact answer, five runtimes',
    body: 'C14N 1.0/1.1, Exclusive C14N and subset, HTML canonical form, RFC 8785 JCS / OSTER TS 1000, key-sorted YAML, TOML 1.1, multi-document streams, deterministic CBOR (RFC 8949 §4.2.1), RDFC-1.0 and JSON-LD 1.1 expansion — the standards the signing and provenance ecosystem builds on, pinned by conformance suites.',
    links: [
      { label: 'Canonical forms', href: '/docs/canon/canonical-forms' },
      { label: 'Conformance matrix', href: '/reports' },
    ],
  },
  {
    eyebrow: 'Compare and merge',
    title: 'Deterministic diff and merge, not a text approximation',
    body: 'Two separate algorithms — positional DOM comparison with profiles and fine-grained filters, and signature-based semantic tree diff with move/rename detection, keyed matching (match_by) and word-level spans — plus structural three-way merge for XML, HTML, JSON and YAML and standard patches.',
    links: [
      { label: 'Compare and diff', href: '/docs/canon/compare-and-diff' },
      { label: 'Patch and merge', href: '/docs/canon/patch-and-merge' },
      { label: 'Field board', href: 'https://github.com/moxml/canon/blob/main/docs/_references/field-board.adoc' },
    ],
  },
  {
    eyebrow: 'Signing and provenance',
    title: 'Preimages that verify across signer and verifier',
    body: 'XMLDSig/XAdES canonicalization, RFC 7638 JWK thumbprints, RFC 7515 JWS signing input, agent-payload vectors, deterministic CBOR and RDFC-1.0 — with hazard limits that keep hostile inputs bounded. One contract for the signed, regulated and agentic web.',
    links: [
      { label: 'Signing and verification', href: '/docs/canon/signing-and-verification' },
      { label: 'Hazard limits', href: 'https://github.com/moxml/canon/blob/main/docs/_references/hazard-limits.adoc' },
    ],
  },
  {
    eyebrow: 'Operations',
    title: 'Streaming digests and a CI-native CLI',
    body: 'Constant-memory streaming canonical output and digests, directory-tree and document-package digests (OOXML/ODF/EPUB), canon CLI 2.0 with unified/JSON/SARIF output, a GitHub Action, pre-commit hooks, canon serve, git merge drivers and a library or C ABI for every stack.',
    links: [
      { label: 'Digests and streaming', href: '/docs/canon/digests-and-streaming' },
      { label: 'CLI options', href: 'https://github.com/moxml/canon/blob/main/docs/reference/cli-options.adoc' },
      { label: 'Runtimes', href: '/docs/canon/runtimes' },
    ],
  },
];

export interface WaveTrack {
  id: string;
  title: string;
  summary: string;
  repo: string;
  number: number;
  href: string;
}

export const CANON_WAVE2: WaveTrack[] = [
  {
    id: 'agentic-signing',
    title: 'Agentic signing and verifiable payload toolkit',
    summary:
      'Data Integrity proofs (eddsa-jcs/rdfc, ML-DSA), JWS/A2A signed receipts, COSE/SCITT receipts, C2PA claim preimages, PQ hybrid delegation envelopes and OSTER TS 1000 tracking.',
    repo: 'canon',
    number: 517,
    href: 'https://github.com/moxml/canon/issues/517',
  },
  {
    id: 'cborld',
    title: 'CBOR-LD 1.0 and JSON-LD 1.2 readiness',
    summary: 'CBOR-LD 1.0 encode/decode with the W3C context registry and JSON-LD 1.2 test-suite tracking.',
    repo: 'canon',
    number: 518,
    href: 'https://github.com/moxml/canon/issues/518',
  },
  {
    id: 'einvoice',
    title: 'E-invoicing 2026–2028 mandate profiles',
    summary:
      'EN 16931:2026 dual-version detection, Factur-X 1.10/ZUGFeRD 2.6, XRechnung 3.0.2, Peppol BIS, KSeF FA(3) and Factur-X PDF XML extraction.',
    repo: 'canon',
    number: 519,
    href: 'https://github.com/moxml/canon/issues/519',
  },
  {
    id: 'office-redline',
    title: 'Office and legal redline parity',
    summary: 'DOCX tracked-changes output and input, XLSX cell-level diff, package part-diff depth and a PDF text lane.',
    repo: 'canon',
    number: 520,
    href: 'https://github.com/moxml/canon/issues/520',
  },
  {
    id: 'performance',
    title: 'Performance parity and quiet-host field board',
    summary: 'Native fast paths by default for JCS/CBOR/JSONL/streaming, small-doc XML parse, regenerated field board and a CI gate.',
    repo: 'canon',
    number: 521,
    href: 'https://github.com/moxml/canon/issues/521',
  },
  {
    id: 'schema-compat',
    title: 'Schema and data-contract compatibility diff',
    summary: 'JSON Schema 2020-12 / OpenAPI 3.1/3.2 directional breaking-change classification in canon CLI.',
    repo: 'canon',
    number: 522,
    href: 'https://github.com/moxml/canon/issues/522',
  },
  {
    id: 'rust-core',
    title: 'Rust core: COSE, Data Integrity, CBOR-LD 1.0',
    summary: 'COSE Sign1, SCITT receipts, C2PA claim preimages, Data Integrity proof preimages, CBOR-LD 1.0 and wasm/C ABI exports.',
    repo: 'canon-rs',
    number: 61,
    href: 'https://github.com/moxml/canon-rs/issues/61',
  },
  {
    id: 'native-perf',
    title: 'Native fast-path performance parity',
    summary: 'JCS, CBOR, JSONL, streaming C14N and small-document parse fast paths in the Rust core and the published extension.',
    repo: 'canon-rs',
    number: 62,
    href: 'https://github.com/moxml/canon-rs/issues/62',
  },
  {
    id: 'jvm-dotnet',
    title: 'Official Java and .NET bindings',
    summary: 'First-party bindings over the canon-c C ABI with CI smoke tests on Linux, macOS and Windows.',
    repo: 'canon-rs',
    number: 63,
    href: 'https://github.com/moxml/canon-rs/issues/63',
  },
  {
    id: 'py-wrappers',
    title: 'Python wrapper completeness',
    summary: 'Exclusive/subset C14N, XML/HTML merge, multidoc, TOML, JSON-LD and agent-payload wrappers.',
    repo: 'canon-py',
    number: 16,
    href: 'https://github.com/moxml/canon-py/issues/16',
  },
  {
    id: 'ts-wrappers',
    title: 'TypeScript wrapper completeness',
    summary: 'The same wrappers and wasm face parity for @moxml/canon.',
    repo: 'canon-ts',
    number: 14,
    href: 'https://github.com/moxml/canon-ts/issues/14',
  },
];

export const CANON_WAVE2_UMBRELLA = {
  label: 'canon#516 — SOTA 2027 wave 2 umbrella',
  href: 'https://github.com/moxml/canon/issues/516',
};
