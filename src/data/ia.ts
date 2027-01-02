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
    versionDate: VERSIONS.updated,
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
    versionDate: VERSIONS.updated,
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
    versionDate: VERSIONS.updated,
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
    versionDate: VERSIONS.updated,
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
      'Use canon on top of the model for the publication contract: C14N 1.1, Exclusive C14N and subset canonical XML, key-sorted canonical YAML, DOM and semantic comparison profiles, RFC 5261 XML Patch, RFC 6902/7396 JSON patches, canonical digests and structural three-way merge (JSON, YAML, XML and HTML).',
      'Run the same model from Ruby publisher tooling (Metanorma), Rust services, Python pipelines and TypeScript tooling.',
      'Shipped in canon 0.3.157: OOXML/ODF/EPUB package digest and semantic part diff (#457), the word-level redline HTML report (#456), XML/HTML structural three-way merge, TOML 1.1 canonicalization, keyed matching (#443), near-linear semantic diff with move/rename detection and word-level spans (#450), the SOTA board refresh/conformance matrix/performance gate (#484), and the cross-runtime surface on RubyGems, crates.io, PyPI and npm (@moxml/canon).',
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
      { label: 'Standards horizon', href: '/docs/standards-horizon' },
      { label: 'Conformance matrix', href: '/docs/conformance/matrix' },
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Conformance model', href: '/docs/conformance' },
      { label: 'Capability matrix', href: '/docs/capabilities' },
      { label: 'Trust & evidence', href: '/trust' },
      { label: 'canon canonical forms', href: '/docs/canon/canonical-forms' },
      { label: 'canon patch & merge', href: '/docs/canon/patch-and-merge' },
      { label: 'canon digests & streaming', href: '/docs/canon/digests-and-streaming' },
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
      "Certify canon's cross-language canonical bytes too: the shared corpus is re-derived from the released Ruby gem, the Rust crate, the TypeScript wasm bundle and the Python bindings on canon-rs CI — the signer and the verifier agree across languages.",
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
      { label: 'Cross-runtime canon parity matrix', href: '/docs/canon/parity' },
      { label: 'Identity corpus & matrix', href: '/docs/capabilities' },
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Benchmarks', href: '/benchmarks' },
      { label: 'Compare with Nokogiri / lxml / xmldom', href: '/why' },
      { label: 'canon runtimes & parity', href: '/docs/canon/runtimes' },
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
      'Use canon for the canonical preimage per signature family: C14N 1.1 / Exclusive C14N / subset for XMLDSig and XAdES (ETSI TS 119 312 V2.2.1 pins C14N 1.0 / Exclusive alongside XML Signature 1.1); RFC 8785 JCS for JWS, Verifiable Credentials and A2A Agent Cards; deterministic CBOR (RFC 8949 §4.2.1) for C2PA claims and COSE in canon-rs 0.1.10; RDFC-1.0 canonical N-Quads in canon-rs 0.1.11, with hazard limits and a poison-graph work budget.',
      'Audit with pinned conformance reports, sanitizer and fuzz gates, and SBOMs on releases.',
      'Shipped through canon 0.3.157: Ruby CBOR and RDFC-1.0 (0.3.153), the XMLDSig canonicalization toolkit and signing helpers with RFC 7638 JWK thumbprints and RFC 7515 JWS signing input (#448), Canon::AgentPayload with vendored conformance vectors, and cross-runtime parity on Ruby, Rust, Python, TypeScript (@moxml/canon) and the C ABI. Agentic signing envelopes (Data Integrity, COSE/SCITT, A2A receipts) are the next wave (#517).',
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
      { label: 'Preimage verifier & diff playground', href: '/canon/playground' },
      { label: 'Trust & evidence', href: '/trust' },
      { label: 'Capability matrix', href: '/docs/capabilities' },
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Security policy', href: `${SITE.githubRuby}/security/policy` },
      { label: 'canon signing & verification', href: '/docs/canon/signing-and-verification' },
      { label: 'canon canonical forms', href: '/docs/canon/canonical-forms' },
      { label: 'canon runtimes', href: '/docs/canon/runtimes' },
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
      'Use canon for structured data operations across XML/HTML/JSON/YAML/TOML: canonical digests and streaming digest_io / canonicalize_io / equivalent_io?, directory-tree and document-package digests, DOM vs semantic diff, RFC 6902/7396/5261 and TOML patches and structural three-way merge with a git merge driver (JSON, YAML, XML, HTML).',
      'Beyond the text formats, canon-rs 0.1.13 ships deterministic CBOR (RFC 8949 §4.2.1), RDFC-1.0 canonical N-Quads, JSON-LD 1.1 expansion, TOML on teptris, multi-document streams and agent-payload helpers; Ruby CBOR, RDFC-1.0, JSON-LD, TOML, multi-document streams and XML/HTML merge ship in canon 0.3.157.',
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
      { label: 'Preimage verifier & diff playground', href: '/canon/playground' },
      { label: 'Format faces', href: '/docs/formats' },
      { label: 'Capability matrix', href: '/docs/capabilities' },
      { label: 'Conformance reports', href: '/reports' },
      { label: 'Benchmarks', href: '/benchmarks' },
      { label: 'canon compare & diff', href: '/docs/canon/compare-and-diff' },
      { label: 'canon patch & merge', href: '/docs/canon/patch-and-merge' },
      { label: 'canon digests & streaming', href: '/docs/canon/digests-and-streaming' },
    ],
    related: ['polyglot-parity', 'standards-publishing'],
  },
  {
    slug: 'ai-agent-pipelines',
    eyebrow: 'AI & agent pipelines',
    title: 'Deterministic XML tools for agent workflows',
    lede: 'Agents are good at proposing changes and bad at guessing XML semantics. moxml gives them — and the services around them — one deterministic parser, validator and transformer as the oracle.',
    problem:
      'Agent workflows that read, validate, repair or transform XML need more than a text editor: exact namespace resolution, schema-aware validation, reproducible canonicalization and structured errors a tool loop can act on. Ad-hoc parsers or prompt-only edits drift, hallucinate elements and make it hard to tell a valid repair from a lucky guess. Today that deterministic surface is usually split across scripts and per-language libraries.',
    approach: [
      'Parse and transform through one deterministic model across Ruby, Rust, Python and TypeScript — same namespaces, same errors, same bytes.',
      'Validate with XSD 1.0/1.1 across the four runtimes, plus DTD, RELAX NG and Schematron where the capability matrix lists support.',
      'Use schema-aware tooling already shipped in Rust: moxml lsp (XSD completion and hover), moxml fmt, and CLI validation and transformation over the same core.',
      'Feed agents structured diagnostics with line/column/offset positions so a validate → explain → patch → revalidate loop has machine-checkable stop conditions.',
      'Run the same checks in CI and at the agent boundary under safe defaults: DOCTYPE rejected, entity-expansion and depth caps.',
      'Use canon for the signing and verification layer of the agentic web: A2A Agent Cards are JWS over JCS-canonicalized cards; IETF 2026 drafts (VERNOT signed MCP/A2A messages, agenttrust trace verification) build JCS preimages with ML-DSA/Ed25519; x402 payment receipts and SCITT signed statements register jcs; C2PA claims are deterministic CBOR; verifiable credentials use RDFC-1.0 or JCS cryptosuites including quantum-resistant ML-DSA/SLH-DSA suites.',
      'canon gives byte-exact RFC 8785 JCS / OSTER TS 1000 across Ruby, Rust, Python, TypeScript (@moxml/canon) and the C ABI, deterministic CBOR (RFC 8949 §4.2.1), RDFC-1.0 with poison-graph hazard limits, and one contract across signer and verifier languages; Ruby CBOR/RDFC, JSON-LD 1.1 expansion and the agent-payload helpers ship in canon 0.3.157. Signed tool receipts and Data Integrity/COSE envelopes are the next wave (canon#517, canon-rs#61).',
      'Use the first-party MCP server (moxml mcp --stdio) and XSD schema oracle merged in moxml-rs (moxml-rs#88): 12 deterministic tools (parse/format, validate, XPath/XSLT, C14N, diff, sign/verify, capabilities) and allowed-children/attributes/types at a path; 6 integration + 7 unit tests pass. Ships in moxml-rs 0.1.28 (crates.io and GitHub release, with wasm tarball, SBOM and SLSA provenance); stdio-only, with DTD/XAdES/merge explicitly unsupported.',
      'Shipped in canon 0.3.157: RFC 7638 JWK thumbprints and RFC 7515 JWS signing input (#448), Canon::AgentPayload, published conformance vectors for the agent payload profiles (RFC 8785, RFC 7638, A2A, VERNOT, x402, SCITT and C2PA-style payloads), and the @moxml/canon 0.1.0 TypeScript package on npm.',
    ],
    example: {
      lang: 'ruby',
      title: 'agent-oracle.rb',
      code: `require "moxml"

ctx = Moxml.new(:leptris)
doc = ctx.parse(File.read("draft.xml"), strict: true)
schema = ctx.xsd_file("article.xsd")

unless schema.valid?(doc)
  abort schema.validate(doc).map(&:message).join("\\n")
end

puts doc.canonical_digest
# Deterministic tool loop: moxml mcp --stdio + schema_oracle (moxml-rs#88)`,
    },
    proof: [
      { label: 'Preimage verifier & diff playground', href: '/canon/playground' },
      { label: 'MCP server + schema oracle (moxml-rs#88)', href: `${SITE.githubRs}/issues/88` },
      { label: 'MCP documentation', href: `${SITE.githubRs}/blob/main/docs/mcp.md` },
      { label: '2027 roadmap', href: '/roadmap#agent-mcp' },
      { label: 'Capability matrix', href: '/docs/capabilities' },
      { label: 'Conformance reports', href: '/reports' },
      { label: 'canon signing & verification', href: '/docs/canon/signing-and-verification' },
      { label: 'canon canonical forms', href: '/docs/canon/canonical-forms' },
      { label: 'canon runtimes', href: '/docs/canon/runtimes' },
    ],
    related: ['polyglot-parity', 'signed-documents'],
  },
  {
    slug: 'financial-documents',
    eyebrow: 'Finance & e-invoicing',
    title: 'Validated XML for regulated finance documents',
    lede: 'E-invoicing mandates and financial reporting depend on layered validation — XSD structure, semantic bindings and Schematron business rules. moxml gives that pipeline one deterministic XML engine across four runtimes.',
    problem:
      'EN 16931 is a semantic data model with UBL 2.1 and UN/CEFACT CII syntax bindings and Schematron business rules; XSD validation proves structure only. Germany phases in e-invoice issuance from Jan 1 2027 for businesses above €800k turnover and Jan 1 2028 for others; Slovakia (Peppol B2B/B2G) and Poland (KSeF final stage) mandate domestic e-invoicing on Jan 1 2027; France requires SMEs and micro-enterprises from Sep 1 2027. Factur-X 1.10 / ZUGFeRD 2.6, effective Jan 4 2027, moves to CII D25A-1 with updated schemas and Schematron, and EN 16931-1:2026 opens a dual-version window from 1 Oct 2027 to 30 Sep 2028. XBRL adds XSD, XLink and XPath-based validation. Pipelines typically split parsing, schema validation and business rules across different libraries and languages.',
    approach: [
      'Parse UBL, CII and XBRL XML under safe defaults: DOCTYPE rejected, entity-expansion and nesting-depth caps.',
      'Validate structure with the XSD 1.0/1.1 engine across Ruby, Rust, Python and TypeScript; evaluate Schematron business rules with the native ISO Schematron layer (Rust, Python and Ruby today — see the capability matrix).',
      'Query with XPath 1.0 across all four runtimes; use the XPath 2.0/3.1 lane and XSLT 2.0/3.0 on the runtimes that expose them.',
      'Canonicalize with C14N 1.0/1.1 or Exclusive C14N for deterministic digests; sign and verify with XMLDSig/XAdES on Ruby, Rust and Python.',
      'Use canon for deterministic invoice exchange: C14N 1.1 / Exclusive C14N and canonical digests for the same bytes at sender and receiver, Canon::Profiles::Einvoice for UBL 2.1 / CII / Factur-X digests, line-ID keyed faceted comparison and validation-result ingestion, structural three-way merge for JSON, YAML, XML and HTML, and directory-tree digests for batch archives.',
      'Run the merged native ISO Schematron layer and deterministic JSON/SARIF validation CLI (moxml-validate) over CI-tested vertical recipes for EN 16931 UBL 2.1/CII, Factur-X 1.10/ZUGFeRD 2.6, XRechnung 3.0.2, XBRL 2.1, NISO STS 1.2, JATS 1.4, TEI P5 and OOXML/ODF/EPUB C14N; ships with moxml-ruby 0.6.97 (moxml-ruby#966). Full OOXML/ODF/EPUB package schemas are not vendored — those recipes cover well-formedness and C14N/digest.',
    ],
    example: {
      lang: 'ruby',
      title: 'validate-invoice.rb',
      code: `require "moxml"

ctx = Moxml.new(:leptris)
schema = ctx.xsd_file("UBL-Invoice-2.1.xsd")
doc = ctx.parse(File.read("invoice.xml"), strict: true)

unless schema.valid?(doc)
  abort schema.validate(doc).map(&:message).join("\\n")
end

puts doc.canonical_digest
# Native Schematron + JSON/SARIF CLI and vertical recipes ship in moxml-ruby 0.6.97 (moxml-ruby#966)`,
    },
    proof: [
      { label: 'Vertical recipes and validation CLI (moxml-ruby#966)', href: `${SITE.githubRuby}/issues/966` },
      { label: 'E-invoicing reference', href: 'https://github.com/moxml/canon/blob/main/docs/_references/e-invoicing.adoc' },
      { label: '2026–2028 mandate profiles track (canon#519)', href: 'https://github.com/moxml/canon/issues/519' },
      { label: '2027 roadmap', href: '/roadmap#regulated-documents' },
      { label: 'Capability matrix', href: '/docs/capabilities' },
      { label: 'Conformance reports', href: '/reports' },
      { label: 'canon canonical forms', href: '/docs/canon/canonical-forms' },
      { label: 'canon digests & streaming', href: '/docs/canon/digests-and-streaming' },
      { label: 'canon patch & merge', href: '/docs/canon/patch-and-merge' },
    ],
    related: ['signed-documents', 'contract-redline'],
  },
  {
    slug: 'contract-redline',
    eyebrow: 'Legal & contract redline',
    title: 'A deterministic redline that holds up to review',
    lede: 'Contract review is splitting into a deterministic compare engine and an AI explanation layer. canon gives the engine: reproducible, word-level, clause-aware differences across XML, HTML, JSON and YAML — with an open contract you can embed anywhere.',
    problem:
      'Legal reviewers and legal-tech builders need to know exactly what changed between two versions of a clause, schedule or structured agreement, and the answer must be identical every time it is recomputed. Text-line diffs obscure moved clauses and formatting noise, proprietary tools lock the evidence in a desktop UI, and AI-only summaries cannot be audited. Agents and MCP tools now call comparison APIs directly, so the diff has to be deterministic and machine-checkable.',
    approach: [
      'Compare with structure: the semantic tree diff finds moved, renamed and reordered nodes (opt-in move_matching and rename_detection), and identity-keyed matching aligns clauses and array items by @id, xml:id or a key field.',
      'Report at word level: text and attribute updates carry Canon::Redline::MarkSet word-level spans, rendered in the self-contained redline HTML report (`canon diff --report redline|html --side-by-side`).',
      'Explain deterministically: `canon explain` turns the diff into an offline, deterministic change summary — an auditable input for an AI layer rather than a replacement for the diff.',
      'Reconcile versions: structural three-way merge (XML/HTML/JSON/YAML) with identity attributes, conflict styles and a git merge driver; RFC 6902/7396/5261 and TOML patches.',
      'Wrap documents: OOXML, ODF and EPUB package digest and semantic part diff; streaming and directory-tree digests for archives.',
      'Proof and provenance: canonical forms (C14N, JCS, CBOR, RDFC-1.0), XMLDSig/JWS preimages and agent-payload helpers for signed review artefacts.',
    ],
    example: {
      lang: 'bash',
      title: 'redline.sh',
      code: `# Deterministic word-level redline report (self-contained HTML)
canon diff old.xml new.xml --report redline --side-by-side --output redline.html

# Keyed clause alignment: moved clauses are MOVE, not DELETE + INSERT
canon diff old.xml new.xml --match-by "@id" --output-format json

# Deterministic change summary for a review trail
canon explain old.xml new.xml`,
    },
    proof: [
      { label: 'Preimage verifier & diff playground', href: '/canon/playground' },
      { label: 'Redline HTML report', href: 'https://github.com/moxml/canon/blob/main/docs/features/diff-formatting/redline-report.adoc' },
      { label: 'Change explanations', href: 'https://github.com/moxml/canon/blob/main/docs/features/explain.adoc' },
      { label: 'canon compare & diff', href: '/docs/canon/compare-and-diff' },
      { label: 'canon patch & merge', href: '/docs/canon/patch-and-merge' },
      { label: 'Field board', href: 'https://github.com/moxml/canon/blob/main/docs/_references/field-board.adoc' },
      { label: 'Office redline track (canon#520)', href: 'https://github.com/moxml/canon/issues/520' },
    ],
    related: ['signed-documents', 'platform-ci'],
  },
  {
    slug: 'platform-ci',
    eyebrow: 'Platform & CI gates',
    title: 'Structured-data gates that belong in your pipeline',
    lede: 'Treat XML, HTML, JSON, YAML and TOML like source code: canonical formatting checks, semantic diff with exit codes and SARIF, three-way merge in git, and streaming digest gates — in any runtime your CI runs.',
    problem:
      'Structured files drift when formatting and key order change; textual diffs drown reviewers in noise; merge conflicts in generated JSON or XML stall releases; and digest gates are usually bolted on with per-language scripts. The same gate should run identically on a laptop, a GitHub runner and an air-gapped server.',
    approach: [
      'Gate canonical form with `canon format --check` (exit 0 clean, 1 would change, 2 error) and recursive directory modes.',
      'Gate semantic equivalence with `canon diff --exit-code --output-format sarif` (SARIF 2.1.0 for GitHub code scanning) or the versioned diff-v1 JSON report.',
      'Gate digests with `canon digest --check EXPECTED` and `--tree` for directory trees; streaming digest_io keeps memory bounded.',
      'Merge structurally with `canon merge` (conflict styles report, markers, JSON) and the git merge driver / diff textconv recipes instead of line merge.',
      'Automate with the first-party GitHub Action (`canon-action`), pre-commit hooks, `canon serve` for an HTTP review service, and the Docker image.',
      'Run the same contract from Ruby, Rust, Python, TypeScript (@moxml/canon) or the C ABI/WASI archives.',
    ],
    example: {
      lang: 'bash',
      title: 'ci-gates.sh',
      code: `canon format --check --recursive contracts/
canon diff old.xml new.xml --output-format sarif > canon.sarif
canon digest --check "$EXPECTED_SHA256" invoice.xml
canon merge --base base.json --ours ours.json --theirs theirs.json --output merged.json`,
    },
    proof: [
      { label: 'CI integration guide', href: 'https://github.com/moxml/canon/blob/main/docs/guides/ci-integration.adoc' },
      { label: 'CLI options reference', href: 'https://github.com/moxml/canon/blob/main/docs/reference/cli-options.adoc' },
      { label: 'canon digests & streaming', href: '/docs/canon/digests-and-streaming' },
      { label: 'canon patch & merge', href: '/docs/canon/patch-and-merge' },
      { label: 'canon runtimes', href: '/docs/canon/runtimes' },
    ],
    related: ['multi-format', 'polyglot-parity'],
  },
];

export interface Comparison {
  slug: string;
  name: string;
  product?: string;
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
  {
    slug: 'field',
    name: 'the incumbents',
    product: 'canon',
    eyebrow: 'canon · field comparison (2027)',
    title: 'canon vs the field: DeltaNova, Oxygen XML, XMLSpy and Litera Compare',
    lede: 'Commercial compare and merge suites — DeltaXignia DeltaNova, Oxygen XML, Altova XMLSpy and Litera Compare — have long served desktop and enterprise review. canon is the open, deterministic contract underneath the workflow: byte-exact canonicalization, semantic diff and structural merge across five runtimes.',
    summary:
      'Use the commercial suites for interactive desktop review, tracked-changes DOCX/PDF redlines and enterprise workflow integration. Use canon when you need a reproducible, embeddable engine: canonical forms pinned to the signing and provenance standards, semantic diff and three-way merge, CI gates, streaming digests, and identical bytes in Ruby, Rust, Python, TypeScript and C. The two can coexist — canon emits deterministic reports (JSON, SARIF, redline HTML) and merges; incumbents handle human review. Competitor capabilities are summarised from public product material as of January 2027; verify current details with each vendor.',
    moxmlWins: [
      'One byte-exact canonicalization contract across five runtimes — C14N, RFC 8785 JCS / OSTER TS 1000, deterministic CBOR, RDFC-1.0, JSON-LD 1.1, YAML and TOML — certified by CI suites and an identity corpus',
      'Open source (MIT) Rust core with a stable C ABI and WASI build: embeddable in services, CI, agents and three-party tools without seat licences',
      'Deterministic semantic tree diff with move/rename detection, identity-keyed matching and word-level spans; DOM and semantic pipelines are separate, documented algorithms',
      'Structural three-way merge for XML/HTML/JSON/YAML with conflict styles, standard patches and a git merge driver',
      'Streaming canonical output and digests plus package/tree digests for large artefacts (OOXML/ODF/EPUB, gigabyte streams)',
      'Published conformance matrix and field board, versioned releases on RubyGems, crates.io, PyPI and npm',
      'Agent and signing preimages — RFC 7638 JWK thumbprints, RFC 7515 JWS input, deterministic CBOR, RDFC-1.0 — with hazard limits, CLI 2.0, SARIF output, GitHub Action and canon serve',
    ],
    otherWins: [
      'Interactive desktop review UI and years of Office/PDF fidelity: tracked-changes DOCX output, PDF redlines and human review workflows (Litera Compare, DeltaNova, XMLSpy, Oxygen)',
      'Document-format breadth beyond structured data (Word, PowerPoint, spreadsheets, PDF) in DeltaNova, and deep S1000D/DITA/DocBook authoring profiles in Oxygen and XMLSpy',
      'Enterprise procurement: vendor support, SLAs, Java/REST/COM integration and decades of installed base',
      'Litera Compare remains the legal-industry incumbent, now layering an AI agent over its deterministic compare engine; DeltaNova consolidates Check/Compare/Merge into an enterprise change-intelligence platform',
      'canon\'s DOCX tracked-changes, XLSX and PDF lanes are wave-2 work (canon#520) — not shipped yet',
    ],
    rows: [
      { dimension: 'Licence and model', moxml: 'Open source (MIT), library/CLI/service', other: 'Proprietary commercial licences (desktop, API, cloud)' },
      { dimension: 'Canonicalization', moxml: 'C14N 1.0/1.1, Exclusive, subset, HTML, JCS/OSTER TS 1000, YAML, TOML, CBOR RFC 8949 §4.2.1, RDFC-1.0, JSON-LD 1.1', other: 'Document/XML compare focus; canonicalization depth varies by product' },
      { dimension: 'Cross-runtime parity', moxml: 'Five runtimes: Ruby, Rust, Python, TypeScript, C ABI/WASI', other: 'Vendor desktop app, Java/REST SDKs or cloud API' },
      { dimension: 'Diff model', moxml: 'DOM comparator + semantic tree diff with move/rename, keyed matching, word-level spans', other: 'Deterministic XML/JSON compare and configurable rules (DeltaNova, Oxygen, XMLSpy); redline (Litera, DeltaNova)' },
      { dimension: 'Three-way merge', moxml: 'XML/HTML/JSON/YAML merge with conflict styles and git merge driver', other: 'Three-way merge in DeltaNova/Oxygen/XMLSpy (edition-dependent)' },
      { dimension: 'Office and PDF redline', moxml: 'OOXML/ODF/EPUB package digest + semantic part diff; DOCX tracked changes and PDF lane on the wave-2 track (#520)', other: 'Native tracked-changes DOCX and PDF redline (Litera, DeltaNova, Apryse, DocsCorp)' },
      { dimension: 'Signing and provenance', moxml: 'XMLDSig/XAdES preimages, JCS/JWK/JWS, deterministic CBOR, RDFC-1.0, agent payloads, hazard limits', other: 'Not a core feature of compare suites' },
      { dimension: 'Automation', moxml: 'CLI 2.0, SARIF, GitHub Action, pre-commit, canon serve, C ABI/WASI', other: 'REST API, Java/COM SDKs, desktop batch workflows' },
      { dimension: 'Evidence', moxml: 'Open conformance reports, identity corpus and field board', other: 'Vendor benchmarks and customer case studies' },
      { dimension: 'Price', moxml: 'Free and open source', other: 'Quote-only or per-seat subscriptions (Draftable publishes a low-cost per-user plan)' },
    ],
    migration:
      'Run canon as the deterministic gate and service layer beside the incumbent review UI: canon diff/merge in CI (SARIF/JSON), redline HTML for review links, canonical digests for signing and archiving. Move human tracked-changes workflows to canon once the Office lane in canon#520 ships.',
    evidence: [
      { label: 'Field board', href: 'https://github.com/moxml/canon/blob/main/docs/_references/field-board.adoc' },
      { label: 'canon docs', href: '/docs/canon' },
      { label: 'Parser comparisons', href: '/compare' },
      { label: 'Conformance reports', href: '/reports' },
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

export interface IndustryContextItem {
  date: string;
  title: string;
  body: string;
  sources: { label: string; href: string }[];
}

export const INDUSTRY_CONTEXT: IndustryContextItem[] = [
  {
    date: '2026 · HTML5',
    title: 'HTML5 conformance moved to web-platform-tests',
    body: 'The html5lib-tests corpus is frozen at 1.1; the canonical HTML tree-construction, tokenizer, encoding and serializer suites now live in web-platform-tests under html/syntax/parsing. Modern parsers advertise 100% on the legacy 1,792 tree-construction cases.',
    sources: [
      {
        label: 'web-platform-tests html/syntax/parsing',
        href: 'https://github.com/web-platform-tests/wpt/tree/master/html/syntax/parsing',
      },
      {
        label: 'html5lib-tests (frozen at 1.1)',
        href: 'https://github.com/html5lib/html5lib-tests',
      },
    ],
  },
  {
    date: '2025–2026 · XML engines',
    title: 'libxml2’s maintenance risk opens the field',
    body: 'After its lead maintainer stepped back in 2025, libxml2 is volunteer-maintained with a CVE backlog. Memory-safe Rust XML parsers now advertise 99.9–100% XMLTS conformance, raising the bar for a libxml2 successor.',
    sources: [
      { label: 'libxml2 repository', href: 'https://github.com/GNOME/libxml2' },
    ],
  },
  {
    date: '17 Nov 2026 · 17 Aug 2027',
    title: 'Chrome removes browser XSLT',
    body: 'Chrome 158 (Nov 17 2026) stops XSLT for Stable users outside Origin Trial and Enterprise Policy; Chrome 176 (Aug 17 2027) expires both. Firefox and WebKit have signaled removal plans, and server-side XslCompiledTransform is XSLT 1.0-only.',
    sources: [
      {
        label: 'Chrome: Removing XSLT for a more secure browser',
        href: 'https://developer.chrome.com/docs/web-platform/deprecating-xslt',
      },
    ],
  },
  {
    date: 'Dec 2026 · Security',
    title: 'Post-quantum XML signatures enter procurement',
    body: 'ETSI TS 119 312 V2.2.1 (Dec 2026) requires ML-DSA/SLH-DSA support for XAdES. IETF draft-eastlake-rfc9231bis-xmlsec-uris -12 (Dec 2026) defines ML-DSA, SLH-DSA, ML-KEM, hybrid KEM and SignatureContext URIs under a provisional W3C namespace.',
    sources: [
      {
        label: 'draft-eastlake-rfc9231bis-xmlsec-uris',
        href: 'https://datatracker.ietf.org/doc/draft-eastlake-rfc9231bis-xmlsec-uris/',
      },
      {
        label: 'ETSI TS 119 312',
        href: 'https://www.etsi.org/deliver/etsi_ts/119300_119399/119312/',
      },
    ],
  },
  {
    date: '1 Jan 2027 · 1 Sep 2027',
    title: 'E-invoicing mandates arrive in Germany and France',
    body: 'Germany requires e-invoice issuance from Jan 1 2027 (prior-year turnover above €800k; everyone else Jan 1 2028). France requires SMEs and micro-enterprises to be able to receive and issue by Sep 1 2027. EN 16931 binds UBL 2.1 and CII plus Schematron business rules.',
    sources: [
      {
        label: 'France & German e-invoicing standard update 2027 (VATCalc)',
        href: 'https://www.vatcalc.com/germany/france-german-e-invoicing-standard-update/',
      },
    ],
  },
  {
    date: '8 Dec 2026 · effective 4 Jan 2027',
    title: 'Factur-X 1.10 and ZUGFeRD 2.6 take effect',
    body: 'The joint FeRD–FNFE release moves to CII D25A-1, adds VAT-inclusive prices and updates code lists, XML schemas and Schematron rules; a spring 2027 release is planned to align with EN 16931:2026.',
    sources: [
      {
        label: 'Factur-X 1.10 / ZUGFeRD 2.6 press release (FeRD)',
        href: 'https://www.ferd-net.de/fileadmin/user_upload/FeRD/Downloads/ZUGFeRD_2.6/ZUGFeRD_2-6_Factur-X_1-10_Press_Release_EN.pdf',
      },
    ],
  },
  {
    date: '2027 · Tooling',
    title: 'Agents need deterministic XML tools',
    body: 'Agent frameworks increasingly call MCP tools and validation loops instead of hand-generating markup; schema-aware validation, canonicalization and structured errors are becoming the interface between models and XML pipelines.',
    sources: [
      { label: 'Model Context Protocol specification', href: 'https://modelcontextprotocol.io/' },
    ],
  },
];

export type RoadmapStatus = 'Shipped' | 'In progress' | 'Planned';

export interface RoadmapTrack {
  id: string;
  priority: 'Programme' | 'P0' | 'P1' | 'P2';
  eyebrow: string;
  title: string;
  status: RoadmapStatus;
  summary: string;
  baseline: string;
  issue: { repo: string; number: number; href: string };
}

export const ROADMAP_PRIORITIES: { key: RoadmapTrack['priority']; label: string; blurb: string }[] = [
  {
    key: 'Programme',
    label: 'Programme',
    blurb: 'The umbrella issue that tracks the whole 2027 roadmap.',
  },
  {
    key: 'P0',
    label: 'P0 · Credibility',
    blurb: 'Conformance evidence and the test platform that make every other claim verifiable.',
  },
  {
    key: 'P1',
    label: 'P1 · Differentiation',
    blurb: 'Capabilities that set moxml apart in 2027: post-quantum signing, assurance and server-side XSLT.',
  },
  {
    key: 'P2',
    label: 'P2 · Growth',
    blurb: 'Parity, vertical recipes, agent tooling and industry adoption.',
  },
];

export const ROADMAP_TRACKS: RoadmapTrack[] = [
  {
    id: 'programme',
    priority: 'Programme',
    eyebrow: 'Umbrella · 2027',
    title: '2027 roadmap: reach industry leadership',
    status: 'In progress',
    summary:
      'Collects the 2026–2027 market shifts, moxml’s USP and prominence strategy, and links every track issue in one place.',
    baseline: 'Living issue; current release baseline is published on the reports and trust pages.',
    issue: { repo: 'moxml-ruby', number: 968, href: `${SITE.githubRuby}/issues/968` },
  },
  {
    id: 'html5',
    priority: 'P0',
    eyebrow: 'HTML5 conformance · moxml-ruby',
    title: 'Adopt WPT HTML5 suites and close the gap to 100%',
    status: 'In progress',
    summary:
      'Move the primary HTML5 suite to web-platform-tests html/syntax/parsing (tree construction, tokenizer, encoding and serializer) on Ruby and Rust, with explicit exclusions only for host-environment cases.',
    baseline:
      'WPT tree construction is wired into reports/CI: 1,967 scored tests, 91.81% Ruby / 91.56% Rust published. Merged libleptris PR #2622 measured 98.52% Ruby (1,938/1,967, 29 remaining); legacy html5lib: 96.93% Ruby / 96.65% Rust.',
    issue: { repo: 'moxml-ruby', number: 961, href: `${SITE.githubRuby}/issues/961` },
  },
  {
    id: 'xml-conformance',
    priority: 'P0',
    eyebrow: 'XML stack conformance · moxml-ruby',
    title: 'XML conformance completeness',
    status: 'In progress',
    summary:
      'Report XMLTS by category, drive both engines to 100% on applicable well-formed and invalid cases, and expand coverage for DTD, RELAX NG, Schematron, XSD 1.0/1.1 and QT3/XSLT 3.0 suites.',
    baseline:
      'XMLTS applicability metadata scored 1,904 applicable tests: 99.90% Ruby (1,902/1,904; 100% with merged opt-in entity WFC #974) and 66.44% Rust (1,265/1,904; pin update pending). DTD suite 229/238; C14N fixes merged (#980) measured 73/76 Ruby on main; W3C XSD 1.0 97.72% Ruby / 97.59% Rust.',
    issue: { repo: 'moxml-ruby', number: 962, href: `${SITE.githubRuby}/issues/962` },
  },
  {
    id: 'conformance-platform',
    priority: 'P0',
    eyebrow: 'Conformance & benchmark platform · moxml-testsuite',
    title: 'Expand the conformance and benchmark platform',
    status: 'In progress',
    summary:
      'Integrate WPT and expanded XML stack suites, add reproducible benchmarks against safe Rust parsers, quick-xml and libxml2, and publish per-category JSON with regression gates.',
    baseline:
      'WPT is wired and measured, XMLTS carries per-category applicability/exclusion metrics, the capability-matrix generator/validator is committed, and initial comparative benchmarks (moxml-ruby, nokogiri, lxml, moxml-rs, quick-xml) are published. Tokenizer/serializer vector suites remain blocked on engine token-input APIs.',
    issue: { repo: 'moxml-testsuite', number: 20, href: `${SITE.githubTestsuite}/issues/20` },
  },
  {
    id: 'pqc-xml-security',
    priority: 'P1',
    eyebrow: 'Post-quantum security · moxml-ruby',
    title: 'Post-quantum XML security',
    status: 'In progress',
    summary:
      'Add ML-DSA/SLH-DSA XMLDSig URIs, SignatureContext handling, ML-KEM/hybrid XML Encryption key transport and XAdES archive digest renewal, validated against OR13 test vectors and interop fixtures.',
    baseline:
      'Merged on main (#975/#93): Ruby ML-DSA 3 + SLH-DSA 12 + SignatureContext (OR13 30/30 extended fixtures), direct ML-KEM 6/6 decrypt vectors, XAdES RenewedDigestsV2; Rust ML-DSA/SLH-DSA + SignatureContext (OR13 30/30 fixtures). Ships in moxml-ruby 0.6.97+ and moxml-rs 0.1.24+ (current releases 0.6.98 and 0.1.28); Python/TypeScript remain not yet implemented.',
    issue: { repo: 'moxml-ruby', number: 963, href: `${SITE.githubRuby}/issues/963` },
  },
  {
    id: 'xml-security-conformance',
    priority: 'P1',
    eyebrow: 'XML security · moxml-ruby',
    title: 'XML security conformance and interop',
    status: 'In progress',
    summary:
      'Establish the classical XMLDSig/XAdES baseline conformance and interop suite, test signature-wrapping mitigations, and define the upgrade seam to post-quantum algorithms.',
    baseline:
      'Classical OR13 fixtures and wrapping mitigations merged (#975): 24/24 classical signatures + 3/3 controls verified against xmlsec1 1.3.12, duplicate-ID reference rejection, Rust signature-hardening 11/11; XAdES baseline profile matrix published. Python/TypeScript classical CI coverage remains open.',
    issue: { repo: 'moxml-ruby', number: 969, href: `${SITE.githubRuby}/issues/969` },
  },
  {
    id: 'performance-memory',
    priority: 'P1',
    eyebrow: 'Performance · moxml-ruby',
    title: 'Cross-runtime performance and memory budgets',
    status: 'In progress',
    summary:
      'Define reproducible latency, peak-RSS, allocation, startup and WASM-size budgets across Ruby, Rust, Python and TypeScript; benchmark against external parsers and enforce CI regression gates.',
    baseline:
      'Cross-runtime budget contract and weekly performance workflow merged (#973). On a 1,642-formula mutation benchmark, position-index rebuilds fell 20→0 and time 47.9s→25.5s; lazy XPath-cache eviction and ordered-result fast paths are in main. Full idle-host benchmark data and regression gates remain.',
    issue: { repo: 'moxml-ruby', number: 970, href: `${SITE.githubRuby}/issues/970` },
  },
  {
    id: 'rust-assurance',
    priority: 'P1',
    eyebrow: 'Assurance & benchmarks · moxml-rs',
    title: 'Rust assurance, benchmarks and libxml2 C ABI lane',
    status: 'In progress',
    summary:
      'Expand fuzzing and sanitizers, verify critical parser invariants, benchmark against safe Rust parsers and libxml2, evaluate a libxml2-compatible C ABI and harden release provenance.',
    baseline:
      'Assurance model, deterministic invariant tests (8/8), ASan/UBSan/TSan + fuzz workflows, coverage workflow, compare-bench lane (quick-xml, roxmltree, rusty_xml, xmloxide, verilith-xml, libxml2), release provenance and C ABI v1/libxml2 subset (#2) are merged. Public benchmark results and C ABI CI verification are pending.',
    issue: { repo: 'moxml-rs', number: 87, href: `${SITE.githubRs}/issues/87` },
  },
  {
    id: 'server-side-xslt',
    priority: 'P1',
    eyebrow: 'Transformations · moxml-ruby',
    title: 'Server-side XSLT 3.0 and streaming',
    status: 'In progress',
    summary:
      'Provide browser-XSLTProcessor migration recipes and a bounded-memory streaming mode for XSLT 3.0 constructs before Chrome 176 (Aug 17 2027) disables XSLT for all users.',
    baseline:
      'Bounded-memory record-window XSLT streaming API (XSLT.stream_records / RecordStreamer), browser-XSLT server-side migration examples and a streaming-vs-non-streaming construct matrix merged (#976). True XSLT 3.0 xsl:stream, xsl:source-document, accumulators and xsl:iterate remain documented gaps.',
    issue: { repo: 'moxml-ruby', number: 964, href: `${SITE.githubRuby}/issues/964` },
  },
  {
    id: 'runtime-parity',
    priority: 'P2',
    eyebrow: 'Cross-runtime parity · moxml-ruby',
    title: 'Test-backed runtime parity matrix',
    status: 'In progress',
    summary:
      'Generate a capability matrix from tests across Ruby, Rust, Python and TypeScript, extend cross-runtime identity tests and close feature gaps with linked issues.',
    baseline:
      'Generated capability matrix committed from live probes: 4 runtimes × 24 keys, 16 documented gaps; Ruby Schematron now reports true through Moxml.capabilities (#978/#25). 215 identity rows across 13 families remain certified; public site matrix sync and gap closure continue.',
    issue: { repo: 'moxml-ruby', number: 965, href: `${SITE.githubRuby}/issues/965` },
  },
  {
    id: 'regulated-documents',
    priority: 'P2',
    eyebrow: 'Vertical standards · moxml-ruby',
    title: 'Regulated document and e-invoicing recipes',
    status: 'In progress',
    summary:
      'Ship CI-tested fixtures and recipes for EN 16931 UBL/CII, XRechnung, Factur-X 1.10/ZUGFeRD 2.6, XBRL, NISO STS/JATS/TEI and OOXML/ODF/EPUB, including Schematron rule evaluation.',
    baseline:
      'Merged (#977/#979): native ISO Schematron over XPath 2.0/3.1, deterministic JSON/SARIF validation CLI, and CI-tested recipes for EN 16931 UBL/CII, Factur-X 1.10/ZUGFeRD 2.6, XRechnung 3.0.2, XBRL 2.1, NISO STS 1.2, JATS 1.4, TEI P5 and OOXML/ODF/EPUB C14N. Ships with moxml-ruby 0.6.97.',
    issue: { repo: 'moxml-ruby', number: 966, href: `${SITE.githubRuby}/issues/966` },
  },
  {
    id: 'agent-mcp',
    priority: 'P2',
    eyebrow: 'Agent tooling · moxml-rs',
    title: 'MCP server and schema oracle',
    status: 'In progress',
    summary:
      'Ship an MCP server exposing deterministic parse, format, validate, XPath/XSLT, canonicalization and signing tools, plus a schema oracle for allowed children, attributes and types at a path.',
    baseline:
      'Merged (#92): moxml mcp --stdio with 12 deterministic tools and an XSD schema oracle; 6 integration tests + 7 unit tests pass. Published in moxml-rs releases through 0.1.28 (crates.io and GitHub, with wasm tarball, SBOM and SLSA provenance); Python/TS exposure pending. Limits: stdio only; DTD/XAdES/merge unsupported.',
    issue: { repo: 'moxml-rs', number: 88, href: `${SITE.githubRs}/issues/88` },
  },
  {
    id: 'c-abi',
    priority: 'P1',
    eyebrow: 'C ABI · moxml-c',
    title: 'Stable C ABI and libxml2-compatible migration layer',
    status: 'In progress',
    summary:
      'Publish a stable C ABI over the Rust engine, then evaluate and ship a libxml2-compatible migration shim with a compatibility matrix and migration guide for libxml2/libxslt users.',
    baseline:
      'ABI v1 and libxml2-compatible subset merged (#2) with public header, migration matrix/guide, C/C++/compat tests and ABI v1 adoption-path decision (#4); sanitized C/C++ boundary CI lane added (#5). CI run verification and package announcement pending.',
    issue: { repo: 'moxml-c', number: 1, href: `${SITE.githubC}/issues/1` },
  },
  {
    id: 'adoption',
    priority: 'P2',
    eyebrow: 'Adoption · moxml-ruby',
    title: 'Industry prominence and adoption programme',
    status: 'In progress',
    summary:
      'Migration cookbooks for Nokogiri, lxml, libxml2 and browser XSLT, a verified install matrix, evidence dashboards, vertical recipes, governance and adoption metrics.',
    baseline:
      'Nokogiri/lxml/libxml2 migration guides, evidence dashboard, governance/release docs and install-matrix checks merged (#972); dated adoption-metrics baseline added (#981); browser-XSLT guide (#976) and vertical recipes (#977) linked. Remaining: post-release metrics review and package-channel follow-ups.',
    issue: { repo: 'moxml-ruby', number: 967, href: `${SITE.githubRuby}/issues/967` },
  },
  {
    id: 'website',
    priority: 'P2',
    eyebrow: 'Website · moxml.github.io',
    title: 'Website IA for 2027',
    status: 'Shipped',
    summary:
      'Adds this roadmap page, sourced 2027 industry context, AI/agent and financial-documents use cases, and updated positioning on the why and trust pages.',
    baseline: 'Delivered in the 2027 site update tracked by this issue.',
    issue: { repo: 'moxml.github.io', number: 56, href: `${SITE.githubSite}/issues/56` },
  },
];
