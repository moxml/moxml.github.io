import { SITE, VERSIONS } from './site';

export interface RuntimeHub {
  slug: string;
  name: string;
  eyebrow: string;
  title: string;
  lede: string;
  install: string;
  version: string;
  versionDate: string;
  registryLabel: string;
  registryHref: string;
  docsHref: string;
  repoHref: string;
  releasesHref: string;
  highlights: string[];
  quickstart: { lang: string; title: string; code: string };
  features: { title: string; body: string }[];
  compat?: { title: string; body: string; href?: string };
  next: { label: string; href: string }[];
}

export const RUNTIMES: RuntimeHub[] = [
  {
    slug: 'ruby',
    name: 'Ruby',
    eyebrow: 'moxml gem · leptris primary adapter',
    title: 'The XML/HTML processing model for Ruby',
    lede: 'One unified API over multiple XML engines, with leptris as the primary adapter — modern conformance, Ractor safety and YJIT-friendly speed.',
    install: 'gem install moxml',
    version: VERSIONS.gem,
    versionDate: VERSIONS.gemDate,
    registryLabel: 'RubyGems',
    registryHref: SITE.rubygems,
    docsHref: '/docs/ruby',
    repoHref: SITE.githubRuby,
    releasesHref: `${SITE.githubRuby}/releases`,
    highlights: [
      'Nokogiri-compatible opt-in layer (`Moxml::Compat::Nokogiri`) for incremental migration',
      'XSD 1.0/1.1, DTD, RELAX NG, XSLT, C14N, XML Signature/Encryption and XAdES',
      'XPath 1.0 plus the XPath 2.0/3.1 lane, XML Catalogs 1.1 and XInclude 1.0',
      'YAML, JSON and TOML format faces over yeptris and teptris',
      'Ractor-safe core, YJIT-friendly wrappers and lazy autoloads on Ruby 3.4+',
    ],
    quickstart: {
      lang: 'ruby',
      title: 'quickstart.rb',
      code: `require "moxml"

ctx = Moxml.new(:leptris)
doc = ctx.parse('<record id="1042"><name>Ada</name></record>')

record = doc.at_xpath("//record")
puts record.text   # => "Ada"
puts doc.to_xml`,
    },
    features: [
      {
        title: 'Adapters, one answer',
        body: 'leptris is the primary engine; :nokogiri and :rexml remain supported adapters. The consistency suite keeps their answers aligned with the model.',
      },
      {
        title: 'Validation and signing',
        body: 'Compile XSD, DTD and RELAX NG schemas, transform with XSLT, canonicalize with C14N 1.0/1.1 and Exclusive C14N, and sign or verify XMLDSig/XAdES documents.',
      },
      {
        title: 'Formats in the same gem',
        body: 'Moxml::YAML (YAML 1.2 core), Moxml::JSON and Moxml::TOML expose the format faces alongside XML and HTML, with the same error taxonomy.',
      },
    ],
    compat: {
      title: 'Coming from Nokogiri?',
      body: 'The opt-in Moxml::Compat::Nokogiri shim installs a Nokogiri-shaped facade without clobbering a loaded real Nokogiri, so existing code can move one call site at a time. Compare the tradeoffs on the Nokogiri comparison page.',
      href: '/compare/nokogiri',
    },
    next: [
      { label: 'Ruby guide', href: '/docs/ruby' },
      { label: 'Nokogiri comparison', href: '/compare/nokogiri' },
      { label: 'Conformance reports', href: '/reports' },
    ],
  },
  {
    slug: 'rust',
    name: 'Rust',
    eyebrow: 'moxml crate · native engine family',
    title: 'The home of the processing model',
    lede: 'The Rust crate owns the model, document layer, C14N and canonical digest — with the leptris, yeptris and teptris engines vendored in the same native build.',
    install: 'cargo add moxml',
    version: VERSIONS.rs,
    versionDate: VERSIONS.rsDate,
    registryLabel: 'crates.io',
    registryHref: SITE.crates,
    docsHref: '/docs/rust',
    repoHref: SITE.githubRs,
    releasesHref: `${SITE.githubRs}/releases`,
    highlights: [
      'Native builds carry leptris-rs, yeptris-rs and teptris-rs — no system engine library',
      'WASM target and the Rust core behind moxml-ts and moxml-py',
      'Schema-aware language server (`moxml lsp`) and formatter (`moxml fmt`) in the CLI',
      'Source byte spans, strict parser policy, XSD/XSLT/C14N/XMLDSig/RELAX NG',
      'Differential fuzzing plus ASan/UBSan and TSan sanitizer gates',
    ],
    quickstart: {
      lang: 'rust',
      title: 'quickstart.rs',
      code: `use moxml::document::Document;

fn main() -> Result<(), moxml::document::Error> {
    let doc = Document::parse(b"<record id=\\"1042\\"><name>Ada</name></record>")?;
    println!("{}", doc.to_xml()?);
    for row in doc.element_rows() {
        println!("{} {:?}", row.name.qualified(), row.attributes);
    }
    Ok(())
}`,
    },
    features: [
      {
        title: 'Reference model + engine family',
        body: 'Document::parse runs the safe default policy — DOCTYPE is rejected, so neither XXE nor entity expansion can start. ParserPolicy governs internal subsets, entity caps and depth limits.',
      },
      {
        title: 'Model faces over yeptris and teptris',
        body: 'moxml::yaml, moxml::json and moxml::toml delegate to the yeptris and teptris engines, with the same types, error taxonomy and capability report as the XML faces.',
      },
      {
        title: 'Tooling built in',
        body: 'The binary ships moxml lsp (schema-aware completion and hover) and moxml fmt, both usable against local XSD schemas.',
      },
    ],
    next: [
      { label: 'Rust guide', href: '/docs/rust' },
      { label: 'Architecture', href: '/docs/architecture' },
      { label: 'Capabilities', href: '/capabilities' },
    ],
  },
  {
    slug: 'python',
    name: 'Python',
    eyebrow: 'moxml on PyPI · PyO3 over moxml-rs',
    title: 'The same model, from Python',
    lede: 'A PyO3 binding over moxml-rs with abi3 wheels for fourteen platforms — the same answers as every other moxml runtime.',
    install: 'pip install moxml',
    version: VERSIONS.py,
    versionDate: VERSIONS.pyDate,
    registryLabel: 'PyPI',
    registryHref: SITE.pypi,
    docsHref: '/docs/python',
    repoHref: SITE.githubPy,
    releasesHref: `${SITE.githubPy}/releases`,
    highlights: [
      'abi3-py310 wheels for macOS universal2, manylinux2014, musllinux 1.2 and Windows',
      'lxml.etree compatibility facade for incremental migration',
      'parse, element_rows and node handles, canonicalize and canonical_digest',
      'XSD, XSLT, streaming C14N and XML Signature over the same Rust core',
      'Shares the identity-corpus verdicts with Ruby, Rust and TypeScript',
    ],
    quickstart: {
      lang: 'python',
      title: 'quickstart.py',
      code: `from moxml import parse, canonicalize_xml, canonical_digest_xml

doc = parse('<record id="1042"><name>Ada</name></record>')
print(doc.to_xml())

for row in doc.element_rows():
    print(row["ordinal"], row["name"], row["attributes"])

print(canonicalize_xml('<r b="2" a="1"/>'))
print(canonical_digest_xml('<r b="2" a="1"/>'))`,
    },
    features: [
      {
        title: 'Safe by default',
        body: 'parse(xml, *, allow_doctype=False, ...) rejects DOCTYPE by default; max_entity_expansion and max_depth bound the unsafe opt-in path.',
      },
      {
        title: 'Model faces and handles',
        body: 'The package exposes the XSD builtin lexical table, schema wildcards, the entity registry, strict-admission findings and JS-to-XSD regex translation alongside the document API.',
      },
      {
        title: 'Conformance',
        body: 'The Python tier drives every row of the four model families it serves against the shared conformance dataset with zero divergences.',
      },
    ],
    compat: {
      title: 'Coming from lxml?',
      body: 'The lxml.etree compatibility facade exposes the familiar ElementTree-style entry points over the moxml model. See the lxml comparison for what maps directly and what differs.',
      href: '/compare/lxml',
    },
    next: [
      { label: 'Python guide', href: '/docs/python' },
      { label: 'lxml comparison', href: '/compare/lxml' },
      { label: 'Packages and reports', href: '/trust' },
    ],
  },
  {
    slug: 'typescript',
    name: 'TypeScript',
    eyebrow: 'WebAssembly · @moxml/moxml on npm',
    title: 'The model in browsers and Node',
    lede: 'A WebAssembly build of the same engine family — no browser-versus-Node divergence, from one npm package.',
    install: 'npm install @moxml/moxml',
    version: VERSIONS.ts,
    versionDate: VERSIONS.tsDate,
    registryLabel: 'npm',
    registryHref: SITE.npm,
    docsHref: '/docs/typescript',
    repoHref: SITE.githubTs,
    releasesHref: `${SITE.githubTs}/releases`,
    highlights: [
      '@xmldom/xmldom compatibility facade for browser-style DOM code',
      'parseHtml, compileXsd, canonicalizeXml and canonicalDigestXml',
      'leptris, yeptris and teptris bindings in one WASM bundle',
      'Works in browsers and Node from the same artifact',
      'Try it client-side in the Playground with no upload and no server',
    ],
    quickstart: {
      lang: 'typescript',
      title: 'quickstart.ts',
      code: `import { parse } from "@moxml/moxml";

const doc = await parse('<record id="1042"><name>Ada</name></record>');
console.log(doc.rootName());             // "record"
console.log(doc.xpathCount("//record")); // 1
console.log(doc.toXml());`,
    },
    features: [
      {
        title: 'One artifact, browser and Node',
        body: 'The WebAssembly runtime is the same engine everywhere — leptris compiled to wasm32 for XML, with yeptris and teptris for YAML/JSON and TOML. TypeScript binds the engine; it does not reimplement the model.',
      },
      {
        title: 'HTML5, XSD and canonicalization',
        body: 'parseHtml runs the WHATWG HTML parser through the engine tier; compileXsd + Schema.validate cover XSD; canonicalizeXml and canonicalDigestXml give inclusive C14N and its SHA-256 digest.',
      },
      {
        title: 'Playground included',
        body: 'The client-side playground exercises the same package in the browser: parse XML, evaluate XPath 1.0, canonicalize and validate against XSD without sending data anywhere.',
      },
    ],
    compat: {
      title: 'Coming from @xmldom/xmldom?',
      body: 'The @moxml/moxml/compat/xmldom facade offers the familiar XMLSerializer and DOMParser shapes over the moxml model. See the xmldom comparison for the tradeoffs (bundle size, WASM startup, supported faces).',
      href: '/compare/xmldom',
    },
    next: [
      { label: 'TypeScript guide', href: '/docs/typescript' },
      { label: 'xmldom comparison', href: '/compare/xmldom' },
      { label: 'Open the Playground', href: '/playground' },
    ],
  },
];

export interface UseCase {
  slug: string;
  eyebrow: string;
  title: string;
  lede: string;
  problem: string;
  approach: string[];
  example: { lang: string; title: string; code: string };
  proof: { label: string; href: string }[];
  related: string[];
}

export const USE_CASES: UseCase[] = [
  {
    slug: 'standards-publishing',
    eyebrow: 'Standards & publishing',
    title: 'XML that has to be right, every time',
    lede: 'Standards bodies and publishing pipelines depend on schema-valid input, deterministic output and auditable transformations. moxml makes those requirements executable.',
    problem:
      'Publishing standards and structured documents (ISO/IEC, NISO STS, JATS, RFCs and Metanorma collections) means validating against large schemas, transforming with XSLT, canonicalizing for signatures and producing byte-identical output across a fleet of services and scripts. Each step usually pulls in a different parser with different edge cases.',
    approach: [
      'Validate with XSD 1.0/1.1, DTD and RELAX NG in the same model that parses the document.',
      'Parse HTML with WHATWG tree construction, including fragment contexts, and transform with XPath 1.0/2.0/3.1 and the XSLT 2.0/3.0 lane.',
      'Resolve XML Catalogs 1.1 and XInclude 1.0 offline through the catalog resolver.',
      'Canonicalize with C14N 1.0/1.1 and Exclusive C14N; sign and verify with XMLDSig/XAdES; stream C14N and digests for large files.',
      'Run the same model from Ruby publisher tooling (Metanorma), Rust services, Python pipelines and TypeScript tooling.',
    ],
    example: {
      lang: 'ruby',
      title: 'validate-and-canonicalize.rb',
      code: `require "moxml"

ctx = Moxml.new(:leptris)
schema = ctx.xsd_file("niso-sts.xsd")
doc = ctx.parse(File.read("standard.xml"))

unless schema.valid?(doc)
  abort schema.validate(doc).map(&:message).join("\\n")
end

puts doc.to_xml
puts doc.canonical_digest`,
    },
    proof: [
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Conformance model', href: '/docs/conformance' },
      { label: 'Capability matrix', href: '/docs/capabilities' },
      { label: 'Trust & evidence', href: '/trust' },
    ],
    related: ['polyglot-parity', 'signed-documents'],
  },
  {
    slug: 'polyglot-parity',
    eyebrow: 'Polyglot platforms',
    title: 'One XML model across every language in your stack',
    lede: 'When a Ruby service, a Rust worker, a Python batch job and a TypeScript CLI touch the same document, divergent parsers become production surprises.',
    problem:
      'Nokogiri, lxml, xmldom and quick-xml each resolve namespaces, entities, XPath edge cases and serialization shapes differently. Teams end up duplicating bug fixes per language and discovering semantic drift only when a downstream signature, digest or validation fails.',
    approach: [
      'Use one documented processing model and identical semantics in Ruby, Rust, Python and TypeScript.',
      'Trust the shared identity corpus: 215 rows across thirteen families are certified by the cross-runtime gate on all four runtimes.',
      'Run the same published external suites per release (W3C XMLTS, html5lib tree construction, W3C XSD 1.0, DTD, RELAX NG, C14N, JSON/YAML/TOML/JCS) with failure buckets and thresholds in the open.',
      'Keep performance predictable: identical engine family behind every binding, published scoreboards and regression gates.',
    ],
    example: {
      lang: 'ruby',
      title: 'same-model.rb',
      code: `require "moxml"

# The same document, the same answers in every runtime.
doc = Moxml.new(:leptris).parse('<r xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Ada</dc:title></r>')
puts doc.xpath("//dc:title")   # => "Ada"
puts doc.canonical_digest`,
    },
    proof: [
      { label: 'Identity corpus & matrix', href: '/docs/capabilities' },
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Benchmarks', href: '/benchmarks' },
      { label: 'Compare with Nokogiri / lxml / xmldom', href: '/why' },
    ],
    related: ['standards-publishing', 'multi-format'],
  },
  {
    slug: 'signed-documents',
    eyebrow: 'Security & signatures',
    title: 'Canonicalization and signatures you can audit',
    lede: 'Signed documents only work when canonicalization is deterministic and untrusted input cannot reach the entity table. moxml treats both as product features.',
    problem:
      'XMLDSig and XAdES fail silently when two implementations canonicalize differently. At the same time, parsing arbitrary documents with external entities or DOCTYPE subsets is a standing XXE and entity-expansion risk. Secure publishing needs safe defaults, explicit policies and a signature path pinned to the same model.',
    approach: [
      'Parse untrusted documents under the security profile: DOCTYPE off by default, entity-expansion and nesting-depth limits, explicit external-entity rejection.',
      'Canonicalize deterministically with inclusive C14N 1.0/1.1 and Exclusive C14N, with streaming C14N and digest for large documents.',
      'Sign and verify with XML Signature 1.1 algorithms, XML Encryption 1.1 and XAdES baseline profiles B-B/B-T/B-LT/B-LTA.',
      'Audit with pinned conformance reports, sanitizer and fuzz gates, and SBOMs on releases.',
    ],
    example: {
      lang: 'ruby',
      title: 'canonical-digest.rb',
      code: `require "moxml"

doc = Moxml.new(:leptris).parse(File.read("signed.xml"), strict: true)
canonical = doc.canonicalize(with_comments: false)
digest = doc.canonical_digest(with_comments: false)

puts canonical
puts digest
# Verify with Moxml::Signature.verify(...) / XAdES profiles`,
    },
    proof: [
      { label: 'Trust & evidence', href: '/trust' },
      { label: 'Capability matrix', href: '/docs/capabilities' },
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Security policy', href: `${SITE.githubRuby}/security/policy` },
    ],
    related: ['standards-publishing', 'polyglot-parity'],
  },
  {
    slug: 'multi-format',
    eyebrow: 'Multi-format data',
    title: 'XML, HTML, YAML, JSON and TOML under one model',
    lede: 'Configuration, metadata and document pipelines rarely stay in one syntax. moxml gives every syntax the same model, error taxonomy and runtime coverage.',
    problem:
      'A pipeline that reads XML, emits JSON, parses YAML configuration and writes TOML normally depends on five libraries with five error models, five key-order conventions and five sets of edge cases — and then has to keep them consistent across languages.',
    approach: [
      'XML and HTML5 share the document model with YAML 1.2 core, JSON and TOML 1.1 faces.',
      'Canonicalization and digests cover JSON (JCS) alongside XML C14N and streaming digests.',
      'The engine family — leptris (XML/HTML), yeptris (YAML/JSON), teptris (TOML) — is shared by every runtime.',
      'One error taxonomy and one capability report tell you exactly which face is available on each runtime.',
    ],
    example: {
      lang: 'ruby',
      title: 'formats.rb',
      code: `require "moxml"

config = Moxml.parse_yaml("retries: 3\\nname: ada\\n")
puts Moxml.serialize_json(config)
puts Moxml.serialize_toml(config)

puts Moxml::Formats.capabilities.inspect
# => {yaml: true, json: true, toml: true}`,
    },
    proof: [
      { label: 'Format faces', href: '/docs/formats' },
      { label: 'Capability matrix', href: '/docs/capabilities' },
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Benchmarks', href: '/benchmarks' },
    ],
    related: ['polyglot-parity', 'standards-publishing'],
  },
];

export interface Comparison {
  slug: string;
  name: string;
  eyebrow: string;
  title: string;
  lede: string;
  summary: string;
  moxmlWins: string[];
  otherWins: string[];
  rows: { dimension: string; moxml: string; other: string }[];
  migration?: string;
  evidence: { label: string; href: string }[];
}

export const COMPARISONS: Comparison[] = [
  {
    slug: 'nokogiri',
    name: 'Nokogiri',
    eyebrow: 'Ruby · Nokogiri comparison',
    title: 'moxml vs Nokogiri',
    lede: 'Both give Ruby a capable XML/HTML toolkit. Nokogiri is the established libxml2 binding; moxml is a modern processing model with published conformance, validation breadth and one shared semantics across four runtimes.',
    summary:
      'Use Nokogiri when you depend on libxml2’s long-established HTML4 quirks or its ecosystem of extensions. Use moxml when you want modern WHATWG HTML5 and standards conformance, schema validation and signing in the same library, Ractor/YJIT-friendly internals, and identical behaviour to your Rust, Python and TypeScript services.',
    moxmlWins: [
      'Identical model and answers across Ruby, Rust, Python and TypeScript, certified by the shared identity corpus',
      'Published per-release conformance reports (html5lib tree construction, W3C XSD, XMLTS, DTD, RELAX NG, C14N, formats)',
      'XSD 1.0/1.1, DTD, RELAX NG, XSLT 2.0/3.0 lane, XML Catalogs 1.1, XInclude and XML Signature/Encryption/XAdES in one gem',
      'Untrusted-document profile: DOCTYPE off by default, entity-expansion and depth caps',
      'Ractor-safe core, YJIT-friendly hot paths and lazy autoloads on Ruby 3.4+',
      'An opt-in Moxml::Compat::Nokogiri shim for incremental migration',
    ],
    otherWins: [
      'Long-established libxml2 ecosystem, extensions and documentation',
      'Broad legacy HTML4/libxml2 quirks and battle-tested production history',
      'Mature libxml2 XSLT/XPath 1.0 compatibility that many existing codebases assume',
    ],
    rows: [
      { dimension: 'Processing model', moxml: 'Written model shared by four runtimes', other: 'libxml2 semantics via Nokogiri' },
      { dimension: 'Conformance evidence', moxml: 'Pinned external suites + identity corpus, per release', other: 'Not published as a per-release report' },
      { dimension: 'Validation', moxml: 'XSD 1.0/1.1, DTD, RELAX NG, Schematron (Rust/Python)', other: 'XSD/DTD via libxml2/Nokogiri schema APIs' },
      { dimension: 'HTML5', moxml: 'WHATWG html5lib tree construction at 96% (both runtimes)', other: 'libxml2 HTML4/HTML5 parsing mode' },
      { dimension: 'Security defaults', moxml: 'Untrusted profile: DOCTYPE off, entity/depth limits', other: 'Depends on parse options passed by caller' },
      { dimension: 'Ractors & YJIT', moxml: 'Ractor-safe core; YJIT-tuned wrappers', other: 'libxml2 extension is not Ractor-safe' },
      { dimension: 'Cross-language parity', moxml: 'Same model in Ruby/Rust/Python/TS', other: 'Ruby only' },
    ],
    migration:
      'The opt-in Moxml::Compat::Nokogiri shim installs a Nokogiri-shaped facade only when the real Nokogiri gem is not already loaded; existing Nokogiri code can migrate incrementally, or stay on the :nokogiri adapter under moxml.',
    evidence: [
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Benchmarks', href: '/benchmarks' },
      { label: 'Ruby runtime hub', href: '/runtimes/ruby' },
    ],
  },
  {
    slug: 'lxml',
    name: 'lxml',
    eyebrow: 'Python · lxml comparison',
    title: 'moxml vs lxml',
    lede: 'lxml is Python’s mature libxml2/libxslt binding. moxml’s Python runtime gives you the same processing model as the Ruby, Rust and TypeScript runtimes, with published conformance and abi3 wheels.',
    summary:
      'Use lxml when you need its long-established Python API surface, XSLT 1.0 via libxslt, or existing lxml-based tooling. Use moxml when your XML is shared with other languages, when you want the shared identity corpus and per-release conformance reports, or when you need the moxml security profile and signature stack.',
    moxmlWins: [
      'Same model, answers and identity-corpus verdicts as Ruby, Rust and TypeScript',
      'PyO3/abi3-py310 wheels across macOS universal2, manylinux2014, musllinux 1.2 and Windows',
      'Safe default parse policy plus strict-admission findings and structured errors',
      'Streaming C14N/digest, XML Signature/Encryption and XSLT 2.0/3.0 lane on the same core',
      'An lxml.etree compatibility facade for incremental migration',
    ],
    otherWins: [
      'Widely adopted Python ecosystem and long production history',
      'Mature libxml2/libxslt coverage including XSLT 1.0 and EXSLT',
      'Direct C-level ElementTree API compatibility',
    ],
    rows: [
      { dimension: 'Processing model', moxml: 'Shared model across Ruby/Rust/Python/TS', other: 'libxml2/libxslt via lxml' },
      { dimension: 'Conformance evidence', moxml: 'Pinned external suites + identity corpus, per release', other: 'libxml2 test suite upstream; not per-release report' },
      { dimension: 'Cross-language parity', moxml: 'Same answers in four runtimes', other: 'Python only' },
      { dimension: 'XSD', moxml: 'XSD 1.0/1.1 core, schema sets', other: 'libxml2 XSD 1.0 schema validation' },
      { dimension: 'Format faces', moxml: 'YAML 1.2, JSON, TOML alongside XML/HTML', other: 'XML/HTML only' },
      { dimension: 'Packaging', moxml: 'abi3 wheels, 14 platforms, PyO3', other: 'Platform wheels for libxml2/libxslt' },
    ],
    migration:
      'The lxml.etree compatibility facade exposes ElementTree-style calls over the moxml model; compare the capability matrix for which faces map directly.',
    evidence: [
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Capability matrix', href: '/docs/capabilities' },
      { label: 'Python runtime hub', href: '/runtimes/python' },
    ],
  },
  {
    slug: 'xmldom',
    name: '@xmldom/xmldom',
    eyebrow: 'TypeScript · xmldom comparison',
    title: 'moxml vs @xmldom/xmldom',
    lede: 'xmldom is a lightweight pure-JavaScript DOM. moxml’s TypeScript runtime binds the same WebAssembly engine family as its Rust and Python cores, with published conformance and the same model across languages.',
    summary:
      'Use @xmldom/xmldom for a tiny pure-JS DOM in browsers or edge workers where WASM is undesirable or bundle size dominates. Use moxml when you need schema validation, HTML5, canonicalization, signatures, format faces, or identical XML semantics between your TypeScript and backend runtimes.',
    moxmlWins: [
      'Same engine family and answers as Rust, Python and Ruby — no JS-only dialect',
      'WHATWG HTML5 parsing, XSD validation, C14N, canonical digest and format faces in one package',
      'Published conformance reports and identity-corpus certification',
      'Browser and Node from the same WASM artifact; no server needed in the Playground',
      'An @moxml/moxml/compat/xmldom compatibility facade',
    ],
    otherWins: [
      'Pure JavaScript with a very small footprint and no WASM startup',
      'Familiar browser DOM API and broad JS ecosystem usage',
      'No compilation step or WebAssembly memory model to manage',
    ],
    rows: [
      { dimension: 'Runtime', moxml: 'WebAssembly engine family + TypeScript bindings', other: 'Pure JavaScript DOM' },
      { dimension: 'Conformance evidence', moxml: 'Published html5lib/XSD/identity reports', other: 'Community tests; not per-release report' },
      { dimension: 'HTML5', moxml: 'WHATWG html5lib tree construction through the engine', other: 'XML/HTML parsing subset' },
      { dimension: 'Validation', moxml: 'XSD validation, schema sets', other: 'No schema validation' },
      { dimension: 'Canonicalization/signing', moxml: 'C14N, digest, XMLDSig (via runtime faces)', other: 'Not built in' },
      { dimension: 'Footprint', moxml: 'WASM bundle (larger; shared with backend engines)', other: 'Small pure JS' },
    ],
    migration:
      'The @moxml/moxml/compat/xmldom facade maps DOMParser and XMLSerializer-style calls onto the moxml model for incremental adoption.',
    evidence: [
      { label: 'Conformance reports', href: '/reports' },
      { label: 'TypeScript runtime hub', href: '/runtimes/typescript' },
      { label: 'Playground', href: '/playground' },
    ],
  },
  {
    slug: 'libxml2',
    name: 'libxml2',
    eyebrow: 'C · libxml2 comparison',
    title: 'moxml vs libxml2',
    lede: 'libxml2 is the reference XML library behind many language bindings. moxml is a processing model written down once and implemented across four runtimes, with the same answers and published conformance evidence.',
    summary:
      'libxml2 remains a battle-tested C foundation and gives you direct C control. moxml targets teams working above language bindings: the same XML/HTML/XSD/XSLT/C14N/signature semantics in Ruby, Rust, Python and TypeScript, a modern HTML5 parser and a security profile by default — without each language binding drifting.',
    moxmlWins: [
      'One written model and identical semantics across Ruby, Rust, Python and TypeScript',
      'Published per-release conformance reports and a cross-runtime identity corpus',
      'WHATWG HTML5 tree construction (96% html5lib on both measured runtimes)',
      'Untrusted-document profile with safe defaults and bounded entity/depth handling',
      'Modern Rust core with WASM and native bindings, plus fuzz and sanitizer gates',
    ],
    otherWins: [
      'Extremely mature C library with decades of production use',
      'Wide platform support and many language bindings',
      'XSLT 1.0/EXSLT support via libxslt',
    ],
    rows: [
      { dimension: 'Scope', moxml: 'Model + engines + four language runtimes', other: 'C library consumed via bindings' },
      { dimension: 'Conformance evidence', moxml: 'Pinned external suites + identity corpus per release', other: 'Own upstream test suite' },
      { dimension: 'Cross-language parity', moxml: 'Shared model; identity gate certifies 4 runtimes', other: 'Binding-specific behaviour' },
      { dimension: 'HTML5', moxml: 'WHATWG html5lib tree construction scored per release', other: 'HTML parser with historical behaviour' },
      { dimension: 'Security posture', moxml: 'Untrusted-document profile; DOCTYPE off by default', other: 'Caller-configured parse flags' },
    ],
    evidence: [
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Benchmarks', href: '/benchmarks' },
      { label: 'Trust & evidence', href: '/trust' },
    ],
  },
];

export interface CapabilityGroup {
  title: string;
  eyebrow: string;
  items: { name: string; detail: string; runtimes: string }[];
  links?: { label: string; href: string }[];
}

export const CAPABILITY_GROUPS: CapabilityGroup[] = [
  {
    eyebrow: '01',
    title: 'Parsing & serialization',
    items: [
      { name: 'XML 1.0 / 1.1', detail: 'Strict and recover parsing, namespaces, entities, source spans, strict well-formedness validation', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'WHATWG HTML5', detail: 'Tree construction, scripting flag, fragment contexts including foreign svg/math, template contents', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'YAML 1.2 core', detail: 'parse, multi-document streams, serialize, document handles', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'JSON', detail: 'parse, serialize, serialize_with; JSON Canonicalization Scheme (JCS)', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'TOML 1.1', detail: 'parse, serialize, serialize_json, document handles', runtimes: 'Ruby · Rust · Python · TypeScript' },
    ],
  },
  {
    eyebrow: '02',
    title: 'Validation & schemas',
    items: [
      { name: 'XSD 1.0 / 1.1', detail: 'Schema compile gate, Schema Component Constraints, assertions, conditional type assignment, openContent, override, explicitTimezone', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'DTD', detail: 'Pure-Ruby DTD parser and validator with internal/external subsets', runtimes: 'Ruby' },
      { name: 'RELAX NG', detail: 'Schema validation over the model', runtimes: 'Ruby · Rust · Python' },
      { name: 'Schematron', detail: 'ISO Schematron validation', runtimes: 'Rust · Python' },
      { name: 'Strict admission', detail: 'Strict-lane well-formedness pre-validation with fast paths for common documents', runtimes: 'Ruby' },
    ],
  },
  {
    eyebrow: '03',
    title: 'Querying & transforms',
    items: [
      { name: 'XPath 1.0', detail: 'Axes, predicates, functions, variables, namespace bindings, node-set ordering', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'XPath 2.0 / 3.1 lane', detail: 'Moxml::XPath2 runtime lane', runtimes: 'Ruby' },
      { name: 'CSS selectors', detail: 'CSS-to-XPath and query helpers', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'XSLT 2.0 / 3.0 lane', detail: 'Stylesheet compilation and transformation', runtimes: 'Ruby · Rust · Python' },
      { name: 'Catalogs & XInclude', detail: 'OASIS XML Catalogs 1.1 resolution and XInclude 1.0', runtimes: 'Ruby' },
    ],
  },
  {
    eyebrow: '04',
    title: 'Security, canonicalization & signatures',
    items: [
      { name: 'Untrusted-document profile', detail: 'DOCTYPE off by default, entity-expansion and depth caps, explicit external-entity rejection', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'C14N 1.0/1.1 + Exclusive', detail: 'Inclusive and exclusive canonical XML, subset support, canonical digests', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'Streaming C14N & digest', detail: 'Bounded-memory canonicalization and digests for large documents', runtimes: 'Ruby · Rust · Python' },
      { name: 'XML Signature / Encryption / XAdES', detail: 'XMLDSig 1.1 algorithms, XML Encryption 1.1 and XAdES baseline profiles', runtimes: 'Ruby · Rust · Python' },
    ],
  },
  {
    eyebrow: '05',
    title: 'Tooling & interoperability',
    items: [
      { name: 'Compatibility facades', detail: 'Nokogiri (Ruby), lxml.etree (Python), @xmldom/xmldom (TypeScript)', runtimes: 'Ruby · Python · TypeScript' },
      { name: 'Schema-aware LSP + formatter', detail: 'moxml lsp completion/hover and moxml fmt in moxml-rs', runtimes: 'Rust' },
      { name: 'Streaming / SAX / pull', detail: 'Streaming parse iteration and SAX handlers', runtimes: 'Ruby · Rust · Python' },
      { name: 'Source spans', detail: 'Source byte spans for elements and attributes', runtimes: 'Rust · Python' },
      { name: 'Error positions & diagnostics', detail: 'Line/column/offset error positions and structured diagnostics', runtimes: 'Ruby · Rust · Python · TypeScript' },
      { name: 'Playground', detail: 'Client-side parse, XPath, C14N and XSD validation in the browser', runtimes: 'TypeScript / WASM' },
    ],
  },
];
