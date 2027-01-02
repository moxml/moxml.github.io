import { VERSIONS } from './site';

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
      `canon ${VERSIONS.canon} on RubyGems · canon-rs ${VERSIONS.canonRs} on crates.io · moxml-canon ${VERSIONS.canonPy} on PyPI · @moxml/canon ${VERSIONS.canonTs} on npm · C ABI and WASI archives on canon-rs releases.`,
    useCases: ['standards-publishing', 'polyglot-parity', 'signed-documents'],
    proofs: [
      { label: 'Conformance matrix', href: '/reports' },
      { label: 'canon canonical forms', href: '/docs/canon/canonical-forms' },
      { label: 'canon patch and merge', href: '/docs/canon/patch-and-merge' },
      { label: 'Trust and evidence', href: '/trust' },
    ],
    track: { label: 'Data Integrity proof preimages and verification (canon#523)', href: 'https://github.com/moxml/canon/issues/523' },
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
      `canon ${VERSIONS.canon} (EN 16931 profiles, keyed matching, near-linear semantic diff) · canon-rs ${VERSIONS.canonRs} (XML/HTML merge, TOML, multi-document) · moxml-canon ${VERSIONS.canonPy} · @moxml/canon ${VERSIONS.canonTs}.`,
    useCases: ['financial-documents', 'multi-format', 'signed-documents'],
    proofs: [
      { label: 'E-invoicing reference', href: 'https://github.com/moxml/canon/blob/main/docs/_references/e-invoicing.adoc' },
      { label: 'canon compare and diff', href: '/docs/canon/compare-and-diff' },
      { label: 'canon digests and streaming', href: '/docs/canon/digests-and-streaming' },
    ],
    track: { label: 'EN 16931:2026 and Factur-X 1.10/ZUGFeRD 2.6 detection (canon#530)', href: 'https://github.com/moxml/canon/issues/530' },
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
      `canon ${VERSIONS.canon} (keyed matching, near-linear semantic diff, word-level spans, explain, package formats, redline report).`,
    useCases: ['contract-redline', 'signed-documents', 'multi-format'],
    proofs: [
      { label: 'canon compare and diff', href: '/docs/canon/compare-and-diff' },
      { label: 'canon signing and verification', href: '/docs/canon/signing-and-verification' },
      { label: 'Field board', href: 'https://github.com/moxml/canon/blob/main/docs/_references/field-board.adoc' },
    ],
    track: { label: 'DOCX tracked-changes output (canon#533)', href: 'https://github.com/moxml/canon/issues/533' },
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
      `canon ${VERSIONS.canon} · canon-rs ${VERSIONS.canonRs} (CBOR, RDFC-1.0, JSON-LD, agent payloads, deterministic CBOR) · canon-py ${VERSIONS.canonPy} · @moxml/canon ${VERSIONS.canonTs}.`,
    useCases: ['ai-agent-pipelines', 'signed-documents', 'polyglot-parity'],
    proofs: [
      { label: 'Agent payload canonicalization', href: 'https://github.com/moxml/canon/blob/main/docs/_references/agent-payload-canonicalization.adoc' },
      { label: 'canon signing and verification', href: '/docs/canon/signing-and-verification' },
      { label: 'Hazard limits', href: 'https://github.com/moxml/canon/blob/main/docs/_references/hazard-limits.adoc' },
    ],
    track: { label: 'Data Integrity proof preimages and verification (canon#523)', href: 'https://github.com/moxml/canon/issues/523' },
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
      `canon ${VERSIONS.canon} · canon-rs ${VERSIONS.canonRs} · moxml-canon ${VERSIONS.canonPy} · @moxml/canon ${VERSIONS.canonTs} · canon-c archives and canon-wasi.`,
    useCases: ['platform-ci', 'multi-format', 'polyglot-parity'],
    proofs: [
      { label: 'CI integration guide', href: 'https://github.com/moxml/canon/blob/main/docs/guides/ci-integration.adoc' },
      { label: 'CLI reference', href: 'https://github.com/moxml/canon/blob/main/docs/reference/cli-options.adoc' },
      { label: 'canon runtimes', href: '/docs/canon/runtimes' },
    ],
    track: { label: 'Schema-level compatibility diff and canon schema-diff (canon#544)', href: 'https://github.com/moxml/canon/issues/544' },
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
      `canon ${VERSIONS.canon} · canon-rs ${VERSIONS.canonRs} · moxml-canon ${VERSIONS.canonPy} · @moxml/canon ${VERSIONS.canonTs}.`,
    useCases: ['multi-format', 'polyglot-parity', 'platform-ci'],
    proofs: [
      { label: 'canon canonical forms', href: '/docs/canon/canonical-forms' },
      { label: 'Parity matrix', href: 'https://github.com/moxml/canon/blob/main/docs/_references/parity-matrix.adoc' },
      { label: 'Conformance reports', href: '/reports' },
    ],
    track: { label: 'CBOR-LD 1.0 encode/decode with W3C vectors (canon#528)', href: 'https://github.com/moxml/canon/issues/528' },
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
    id: 'data-integrity',
    title: 'Data Integrity proof preimages and verification',
    summary: 'eddsa-jcs-2022, eddsa-rdfc-2022 and ML-DSA/SLH-DSA proof preimages in Ruby and the Rust core.',
    repo: 'canon',
    number: 523,
    href: 'https://github.com/moxml/canon/issues/523',
  },
  {
    id: 'a2a-receipts',
    title: 'A2A signed receipts, Agent Card JWS and PQ hybrid delegation preimage',
    summary: 'JWS over JCS for signed receipts and Agent Cards; the hybrid Ed25519 + ML-DSA-65 delegation envelope.',
    repo: 'canon',
    number: 524,
    href: 'https://github.com/moxml/canon/issues/524',
  },
  {
    id: 'cose-scitt',
    title: 'COSE_Sign1, SCITT receipts and C2PA claim preimages',
    summary: 'Deterministic-CBOR envelope create/verify for SCITT receipts and C2PA claims, Ruby + Rust core (canon-rs#64).',
    repo: 'canon',
    number: 525,
    href: 'https://github.com/moxml/canon/issues/525',
  },
  {
    id: 'cborld',
    title: 'CBOR-LD 1.0 encode/decode',
    summary: 'W3C CBOR-LD 1.0 with context/tag registry and vectors, Ruby + Rust core (canon-rs#67).',
    repo: 'canon',
    number: 528,
    href: 'https://github.com/moxml/canon/issues/528',
  },
  {
    id: 'einvoice-2026',
    title: 'EN 16931:2026 and Factur-X 1.10/ZUGFeRD 2.6 profile detection',
    summary: 'Dual-version window detection and the 4 Jan 2027 Factur-X revision.',
    repo: 'canon',
    number: 530,
    href: 'https://github.com/moxml/canon/issues/530',
  },
  {
    id: 'einvoice-national',
    title: 'National e-invoicing profile detection',
    summary: 'XRechnung 3.0.2, Peppol BIS 3.x and KSeF FA(3) profiles and fixtures.',
    repo: 'canon',
    number: 531,
    href: 'https://github.com/moxml/canon/issues/531',
  },
  {
    id: 'docx-tracked',
    title: 'DOCX tracked-changes output',
    summary: 'Render canon diffs as OOXML w:ins/w:del in a valid DOCX package.',
    repo: 'canon',
    number: 533,
    href: 'https://github.com/moxml/canon/issues/533',
  },
  {
    id: 'xlsx-diff',
    title: 'XLSX cell-level semantic diff',
    summary: 'Spreadsheet model and cell-level semantic diff over the OOXML package.',
    repo: 'canon',
    number: 535,
    href: 'https://github.com/moxml/canon/issues/535',
  },
  {
    id: 'native-default',
    title: 'Ruby native fast paths by default',
    summary: 'Route JCS, CBOR, JSONL, streaming, RDFC and semantic diff through Canon::Native when loaded.',
    repo: 'canon',
    number: 538,
    href: 'https://github.com/moxml/canon/issues/538',
  },
  {
    id: 'field-board',
    title: 'Quiet-host field board regeneration and CI gate',
    summary: 'Replace the load-133 reference run with a quiet-host board, native lanes and post-#512 numbers.',
    repo: 'canon',
    number: 541,
    href: 'https://github.com/moxml/canon/issues/541',
  },
  {
    id: 'schema-aware-diff',
    title: 'Schema-aware native diffing (XML, YAML, TOML)',
    summary: 'Schema IR and typed instance model, format adapters, schema-driven ordering/identity/typed values, and schema compatibility primitives.',
    repo: 'canon',
    number: 543,
    href: 'https://github.com/moxml/canon/issues/543',
  },
  {
    id: 'schema-compat',
    title: 'Schema-level compatibility diff and canon schema-diff',
    summary: 'JSON Schema 2020-12 and XSD schema compatibility primitives with CLI unified/JSON/SARIF output; OpenAPI direction rules are an application policy example.',
    repo: 'canon',
    number: 544,
    href: 'https://github.com/moxml/canon/issues/544',
  },
  {
    id: 'java-binding',
    title: 'Official Java binding over the canon-c C ABI',
    summary: 'Foreign Function & Memory API binding, jar packaging and CI smoke on three OSes.',
    repo: 'canon-rs',
    number: 71,
    href: 'https://github.com/moxml/canon-rs/issues/71',
  },
  {
    id: 'dotnet-binding',
    title: 'Official .NET binding over the canon-c C ABI',
    summary: 'P/Invoke binding, NuGet layout and CI smoke on three OSes.',
    repo: 'canon-rs',
    number: 72,
    href: 'https://github.com/moxml/canon-rs/issues/72',
  },
  {
    id: 'py-wrappers',
    title: 'Python wrapper completeness',
    summary: 'Seven atomic wrapper issues: #17–#23 (C14N subset, XML/HTML merge, multidoc, TOML, JSON-LD, agent payload, wave-2 ops).',
    repo: 'canon-py',
    number: 17,
    href: 'https://github.com/moxml/canon-py/issues/17',
  },
  {
    id: 'ts-wrappers',
    title: 'TypeScript wrapper completeness',
    summary: 'Seven atomic wrapper issues: #15–#21 (C14N subset, XML/HTML merge, multidoc, TOML, JSON-LD, agent payload, wave-2 wasm).',
    repo: 'canon-ts',
    number: 15,
    href: 'https://github.com/moxml/canon-ts/issues/15',
  },
];

export const CANON_WAVE2_UMBRELLA = {
  label: 'canon#516 — SOTA 2027 wave 2 umbrella',
  href: 'https://github.com/moxml/canon/issues/516',
};
