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
  pypi: 'https://pypi.org/project/moxml/',
} as const;

export const VERSIONS = {
  gem: '0.6.96',
  gemDate: '2026-12-31',
  rs: '0.1.23',
  rsDate: '2026-12-31',
  ts: '0.1.18',
  tsDate: '2026-12-31',
  py: '0.1.9',
  pyDate: '2026-12-31',
  canon: '0.3.146',
  canonDate: '2026-12-28',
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
  { href: '/capabilities', label: 'Capabilities', extra: true },
  { href: '/trust', label: 'Trust', extra: true },
  { href: '/docs', label: 'Docs' },
  { href: '/benchmarks', label: 'Benchmarks', extra: true },
  { href: '/changelog', label: 'Changelog', extra: true },
];

export interface DocsEntry {
  href: string;
  label: string;
  blurb: string;
  group?: string;
}

export const DOCS_NAV: DocsEntry[] = [
  {
    href: '/docs/getting-started',
    label: 'Getting started',
    blurb: 'Install a runtime and serialize your first document.',
    group: 'Start here',
  },
  {
    href: '/docs/formats',
    label: 'Formats',
    blurb: 'XML, HTML, JSON, TOML and YAML — one model, five syntaxes, three engines.',
    group: 'Formats & standards',
  },
  {
    href: '/docs/conformance',
    label: 'Conformance',
    blurb: 'The moxml processing model and the shared conformance suite.',
    group: 'Formats & standards',
  },
  {
    href: '/docs/capabilities',
    label: 'Capabilities',
    blurb: 'The cross-runtime capability matrix and the identity-corpus verdicts.',
    group: 'Formats & standards',
  },
  {
    href: '/docs/ruby',
    label: 'Ruby',
    blurb: 'The moxml gem — the XML/HTML processing model for Ruby.',
    group: 'Runtimes',
  },
  {
    href: '/docs/rust',
    label: 'Rust',
    blurb: 'The moxml crate — the model, C14N and the document layer in Rust.',
    group: 'Runtimes',
  },
  {
    href: '/docs/python',
    label: 'Python',
    blurb: 'The Python runtime over PyO3 — the same model, from Python.',
    group: 'Runtimes',
  },
  {
    href: '/docs/typescript',
    label: 'TypeScript',
    blurb: 'The moxml package over the WebAssembly runtime.',
    group: 'Runtimes',
  },
  {
    href: '/docs/c',
    label: 'C',
    blurb: 'The C library — one ABI over the engine.',
    group: 'Runtimes',
  },
  {
    href: '/docs/architecture',
    label: 'Architecture',
    blurb: 'The leptris/yeptris/teptris engines, the shared model, and the runtimes that bind them.',
    group: 'Architecture & tools',
  },
  {
    href: '/docs/engines',
    label: 'Engines',
    blurb: 'The leptris engine family — leptris (XML/HTML), yeptris (YAML and JSON), teptris (TOML).',
    group: 'Architecture & tools',
  },
  {
    href: '/docs/canon',
    label: 'canon',
    blurb: 'Canonical forms, canonical digests and semantic comparison — one contract, runtimes for Ruby, Rust, Python and TypeScript.',
    group: 'Architecture & tools',
  },
];
