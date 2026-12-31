export const SITE = {
  name: 'moxml',
  title: 'moxml — the serializer engine for XML, JSON, TOML and YAML',
  description:
    'moxml is the serializer engine for XML, JSON, TOML and YAML: one processing model over the leptris, yeptris and teptris engines, with runtimes for Ruby, Rust, Python, TypeScript and C.',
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
  gem: '0.6.95',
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
}

export const NAV: NavEntry[] = [
  { href: '/', label: 'Home' },
  { href: '/docs', label: 'Docs' },
  { href: '/playground', label: 'Playground' },
  { href: '/benchmarks', label: 'Benchmarks' },
  { href: '/blog', label: 'Blog' },
  { href: '/changelog', label: 'Changelog' },
  { href: '/about', label: 'About' },
];

export interface DocsEntry {
  href: string;
  label: string;
  blurb: string;
}

export const DOCS_NAV: DocsEntry[] = [
  {
    href: '/docs/getting-started',
    label: 'Getting started',
    blurb: 'Install a runtime and serialize your first document.',
  },
  {
    href: '/docs/formats',
    label: 'Formats',
    blurb: 'XML, JSON, TOML and YAML — one model, four syntaxes, three engines.',
  },
  {
    href: '/docs/architecture',
    label: 'Architecture',
    blurb: 'The leptris/yeptris/teptris engines, the shared model, and the runtimes that bind them.',
  },
  {
    href: '/docs/engines',
    label: 'Engines',
    blurb: 'The leptris engine family — leptris (XML), yeptris (YAML and JSON), teptris (TOML).',
  },
  {
    href: '/docs/ruby',
    label: 'Ruby',
    blurb: 'The moxml gem — the XML processing model for Ruby.',
  },
  {
    href: '/docs/rust',
    label: 'Rust',
    blurb: 'The moxml crate — the model, C14N and the document layer in Rust.',
  },
  {
    href: '/docs/typescript',
    label: 'TypeScript',
    blurb: 'The moxml package over the WebAssembly runtime.',
  },
  {
    href: '/docs/python',
    label: 'Python',
    blurb: 'The Python runtime over pyo3 — the same model, from Python.',
  },
  {
    href: '/docs/c',
    label: 'C',
    blurb: 'The C library — one ABI over the engine.',
  },
  {
    href: '/docs/canon',
    label: 'canon',
    blurb: 'Canonical forms, canonical digests and semantic comparison — one contract, runtimes for Ruby, Rust, Python and TypeScript.',
  },
  {
    href: '/docs/conformance',
    label: 'Conformance',
    blurb: 'The moxml processing model and the shared conformance suite.',
  },
  {
    href: '/docs/capabilities',
    label: 'Capabilities',
    blurb: 'The cross-runtime capability matrix and the identity-corpus verdicts.',
  },
];
