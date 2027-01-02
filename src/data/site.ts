import { VERSIONS } from './generated/registry';

export { VERSIONS };

export const SITE = {
  name: 'moxml',
  title: 'moxml — one XML/HTML processing model for Ruby, Rust, Python and TypeScript',
  description:
    'moxml is the conformance-first XML and HTML processing model for Ruby, Rust, Python and TypeScript: XSD 1.1, WHATWG HTML5, XPath 2.0/3.1, XSLT, C14N, XML Signature and YAML/JSON/TOML, with published conformance reports and libxml2-class performance.',
  url: 'https://www.moxml.org',
  githubOrg: 'https://github.com/moxml',
  githubSite: 'https://github.com/moxml/moxml.github.io',
  githubRuby: 'https://github.com/moxml/moxml-ruby',
  githubRs: 'https://github.com/moxml/moxml-rs',
  githubTs: 'https://github.com/moxml/moxml-ts',
  githubTestsuite: 'https://github.com/moxml/moxml-testsuite',
  githubPy: 'https://github.com/moxml/moxml-py',
  githubC: 'https://github.com/moxml/moxml-c',
  githubCanon: 'https://github.com/moxml/canon',
  githubCanonRs: 'https://github.com/moxml/canon-rs',
  githubCanonPy: 'https://github.com/moxml/canon-py',
  githubCanonTs: 'https://github.com/moxml/canon-ts',
  rubygems: 'https://rubygems.org/gems/moxml',
  rubygemsCanon: 'https://rubygems.org/gems/canon',
  cratesCanon: 'https://crates.io/crates/canon-rs',
  crates: 'https://crates.io/crates/moxml',
  npm: 'https://www.npmjs.com/package/@moxml/moxml',
  npmCanon: 'https://www.npmjs.com/package/@moxml/canon',
  pypi: 'https://pypi.org/project/moxml/',
  pypiCanon: 'https://pypi.org/project/moxml-canon/',
  githubCanonRefs: 'https://github.com/moxml/canon/tree/main/docs/_references',
  canonFieldBoard: 'https://github.com/moxml/canon/blob/main/docs/_references/field-board.adoc',
  canonConformanceMatrix: 'https://github.com/moxml/canon/blob/main/docs/_references/conformance-matrix.adoc',
  canonParityMatrix: 'https://github.com/moxml/canon/blob/main/docs/_references/parity-matrix.adoc',
  githubConformance: 'https://github.com/moxml/conformance',
} as const;

export interface NavEntry {
  href: string;
  label: string;
  extra?: boolean;
}

export const NAV: NavEntry[] = [
  { href: '/why', label: 'Why moxml' },
  { href: '/runtimes', label: 'Runtimes' },
  { href: '/use-cases', label: 'Use cases' },
  { href: '/audiences', label: 'Audiences' },
  { href: '/canon', label: 'canon' },
  { href: '/docs', label: 'Docs' },
  { href: '/capabilities', label: 'Capabilities', extra: true },
  { href: '/trust', label: 'Trust', extra: true },
  { href: '/benchmarks', label: 'Benchmarks', extra: true },
  { href: '/changelog', label: 'Changelog', extra: true },
];

export type DocsGroup = 'moxml' | 'canon';

export const DOCS_GROUP_HEADINGS: Record<DocsGroup, string> = {
  moxml: 'moxml — the serializer engine',
  canon: 'canon — canonicalization, comparison, patch & merge',
};

export interface DocsEntry {
  href: string;
  label: string;
  blurb: string;
  /** Product the guide belongs to; docs render one heading per group. */
  group: DocsGroup;
  /** Optional sub-heading inside a group (the moxml guide sections). */
  section?: string;
}

export const DOCS_NAV: DocsEntry[] = [
  {
    href: '/docs/getting-started',
    label: 'Getting started',
    blurb: 'Install a runtime and serialize your first document.',
    group: 'moxml',
    section: 'Start here',
  },
  {
    href: '/docs/formats',
    label: 'Formats',
    blurb: 'XML, HTML, JSON, TOML and YAML — one model, five syntaxes, three engines.',
    group: 'moxml',
    section: 'Formats & standards',
  },
  {
    href: '/docs/conformance',
    label: 'Conformance',
    blurb: 'The moxml processing model and the shared conformance suite.',
    group: 'moxml',
    section: 'Formats & standards',
  },
  {
    href: '/docs/conformance/matrix',
    label: 'Conformance matrix',
    blurb: 'Every canon/moxml vector family, its case counts, operations and standards coverage.',
    group: 'moxml',
    section: 'Formats & standards',
  },
  {
    href: '/docs/standards-horizon',
    label: 'Standards horizon',
    blurb: '2027 standards status, deadlines and corpus coverage, generated from the horizon registry.',
    group: 'moxml',
    section: 'Formats & standards',
  },
  {
    href: '/docs/capabilities',
    label: 'Capabilities',
    blurb: 'The cross-runtime capability matrix and the identity-corpus verdicts.',
    group: 'moxml',
    section: 'Formats & standards',
  },
  {
    href: '/docs/ruby',
    label: 'Ruby',
    blurb: 'The moxml gem — the XML/HTML processing model for Ruby.',
    group: 'moxml',
    section: 'Runtimes',
  },
  {
    href: '/docs/rust',
    label: 'Rust',
    blurb: 'The moxml crate — the model, C14N and the document layer in Rust.',
    group: 'moxml',
    section: 'Runtimes',
  },
  {
    href: '/docs/python',
    label: 'Python',
    blurb: 'The Python runtime over PyO3 — the same model, from Python.',
    group: 'moxml',
    section: 'Runtimes',
  },
  {
    href: '/docs/typescript',
    label: 'TypeScript',
    blurb: 'The moxml package over the WebAssembly runtime.',
    group: 'moxml',
    section: 'Runtimes',
  },
  {
    href: '/docs/c',
    label: 'C',
    blurb: 'The C library — one ABI over the engine.',
    group: 'moxml',
    section: 'Runtimes',
  },
  {
    href: '/docs/architecture',
    label: 'Architecture',
    blurb: 'The leptris/yeptris/teptris engines, the shared model, and the runtimes that bind them.',
    group: 'moxml',
    section: 'Architecture & tools',
  },
  {
    href: '/docs/engines',
    label: 'Engines',
    blurb: 'The leptris engine family — leptris (XML/HTML), yeptris (YAML and JSON), teptris (TOML).',
    group: 'moxml',
    section: 'Architecture & tools',
  },
  {
    href: '/docs/versions',
    label: 'Versions & registry',
    blurb: 'Runtime versions, release state, dependency pins and the corpus pin, generated from the version registry.',
    group: 'moxml',
    section: 'Architecture & tools',
  },
  {
    href: '/docs/canon',
    label: 'canon',
    blurb:
      'Canonical forms, canonical digests, comparison, patches and merge for XML, HTML, JSON, YAML, TOML, CBOR, RDFC-1.0 and JSON-LD — one contract across Ruby, Rust, Python, TypeScript and C.',
    group: 'canon',
  },
  {
    href: '/docs/canon/canonical-forms',
    label: 'Canonical forms',
    blurb:
      'The deterministic byte form per format: C14N 1.1, Exclusive C14N and subset, HTML, RFC 8785 JCS, YAML, TOML 1.1, multi-document streams, deterministic CBOR, RDFC-1.0 and JSON-LD.',
    group: 'canon',
  },
  {
    href: '/docs/canon/compare-and-diff',
    label: 'Compare and diff',
    blurb:
      'The DOM comparator and the semantic tree diff — two separate pipelines — plus match-option depth rules, the redline HTML report, change explanations, e-invoicing profiles and hazard limits.',
    group: 'canon',
  },
  {
    href: '/docs/canon/patch-and-merge',
    label: 'Patch and merge',
    blurb:
      'RFC 6902 JSON Patch, RFC 7396 merge patch, RFC 5261 XML patch, TOML patches and structural three-way merge for JSON, YAML, XML and HTML, with the git merge driver.',
    group: 'canon',
  },
  {
    href: '/docs/canon/digests-and-streaming',
    label: 'Digests and streaming',
    blurb:
      'Canonical SHA-256 digests, streaming digests and canonical output, directory-tree and document-package digests, and the canon digest CLI.',
    group: 'canon',
  },
  {
    href: '/docs/canon/signing-and-verification',
    label: 'Signing and verification',
    blurb:
      'Which canonicalization each signature standard demands, the XMLDSig/JWS/JWK toolkit, agent payloads, the preimage entry points and the hazard limits.',
    group: 'canon',
  },
  {
    href: '/canon/playground',
    label: 'Playground & verifier',
    blurb:
      'Browser preimage verifier and semantic diff demo over the published @moxml/canon wasm bundle — client-side only.',
    group: 'canon',
  },
  {
    href: '/docs/canon/runtimes',
    label: 'Canon runtimes',
    blurb:
      'Runtime and API parity: the Ruby gem, Rust crate, Python package, TypeScript bindings and C ABI — the parity matrix, including the gaps.',
    group: 'canon',
  },
  {
    href: '/docs/canon/parity',
    label: 'Parity matrix',
    blurb:
      'The generated cross-runtime canon API parity matrix: every operation, option, symbol and gap.',
    group: 'canon',
  },
];
