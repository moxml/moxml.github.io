import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DIFF_FORMATS,
  DIFF_PROFILES,
  PROFILES_BY_FORMAT,
  VERIFY_LANES,
  buildReport,
  compareDigest,
  initCanonPlayground,
  runDocumentDiff,
  runSchemaOverlay,
  sha256Hex,
  validateJsonSchemaSubset,
  verifyPreimage,
  type DiffRequest,
  type VerifyRequest,
} from '../src/data/canon-playground';
import {
  DIFF_SAMPLES,
  VERIFY_SAMPLES,
  type DiffSample,
  type VerifySample,
} from '../src/data/canon-playground-samples';
import { USE_CASES } from '../src/data/ia';
import { VERSIONS } from '../src/data/site';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const sampleRequest = (lane: (typeof VERIFY_LANES)[number]['id'], sample: VerifySample): VerifyRequest => ({
  lane,
  input: sample.input,
  secondary: sample.secondary,
  inclusivePrefixes: sample.inclusivePrefixes,
  withComments: sample.withComments,
  expected: sample.expected,
});

const diffRequest = (sample: DiffSample): DiffRequest => ({
  format: sample.format,
  first: sample.first,
  second: sample.second,
  profile: sample.profile,
  semantic: true,
  matchBy: sample.matchBy,
  schema: sample.schema,
  schemaDialect: sample.schemaDialect,
});

describe('canon playground page, pin and links (#77)', () => {
  it('the playground page exists and is in the docs nav', () => {
    expect(existsSync(join(root, 'src/pages/canon/playground.astro'))).toBe(true);
    expect(existsSync(join(root, 'src/components/CanonPlayground.vue'))).toBe(true);
  });

  it('pins @moxml/canon exactly to the published canon-ts release', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(pkg.dependencies['@moxml/canon']).toMatch(/^\d+\.\d+\.\d+$/);
    expect(pkg.dependencies['@moxml/canon']).toBe(VERSIONS.canonTs);
    const lock = JSON.parse(readFileSync(join(root, 'package-lock.json'), 'utf8'));
    expect(lock.packages['node_modules/@moxml/canon'].version).toBe(pkg.dependencies['@moxml/canon']);
  });

  it('the wasm bundle initializes and reports its canon-rs version', async () => {
    const wasmVersion = await initCanonPlayground();
    expect(wasmVersion).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it('is linked from docs, use cases and canon pages', () => {
    for (const file of [
      'src/pages/docs/canon.astro',
      'src/pages/docs/canon/signing-and-verification.astro',
      'src/pages/docs/canon/compare-and-diff.astro',
      'src/pages/docs/canon/runtimes.astro',
      'src/pages/canon.astro',
      'src/pages/docs/index.astro',
    ]) {
      expect(readFileSync(join(root, file), 'utf8'), `${file} links /canon/playground`).toContain(
        '/canon/playground',
      );
    }
    for (const slug of ['signed-documents', 'ai-agent-pipelines', 'multi-format', 'contract-redline']) {
      const useCase = USE_CASES.find((item) => item.slug === slug);
      expect(useCase, `${slug} use case`).toBeDefined();
      expect(
        useCase?.proof.some((proof) => proof.href === '/canon/playground'),
        `${slug} links the playground`,
      ).toBe(true);
    }
  });

  it('is client-side only: no upload or network calls in the page, component or data module', () => {
    const sources = [
      'src/pages/canon/playground.astro',
      'src/components/CanonPlayground.vue',
      'src/data/canon-playground.ts',
      'src/data/canon-playground-samples.ts',
    ].map((file) => readFileSync(join(root, file), 'utf8'));
    for (const source of sources) {
      expect(source).not.toMatch(/\bfetch\s*\(/);
      expect(source).not.toMatch(/XMLHttpRequest/);
      expect(source).not.toMatch(/new\s+WebSocket/);
      expect(source).not.toMatch(/sendBeacon/);
      expect(source).not.toMatch(/https?:\/\/[^\s'"`]+\/(?:api|upload)/);
    }
    const component = readFileSync(join(root, 'src/components/CanonPlayground.vue'), 'utf8');
    expect(component).toContain('navigator.clipboard');
    expect(component).toContain('new Blob');
    expect(component).toContain('URL.createObjectURL');
    expect(component).toContain("link.download = 'canon-playground-report.json'");
    expect(component).toContain('currentReportText');
  });
});

describe('preimage verifier lanes', () => {
  it('covers JCS, C14N, RDFC, CBOR (COSE/C2PA), JWS (A2A/SCITT) and JWK', () => {
    const ids = VERIFY_LANES.map((lane) => lane.id);
    expect(ids).toEqual([
      'jcs',
      'c14n',
      'exclusive-c14n',
      'c14n-subset',
      'rdfc',
      'cbor',
      'jws',
      'jwk',
    ]);
    const families = VERIFY_LANES.flatMap((lane) => lane.families);
    for (const family of ['JCS', 'XMLDSig', 'RDF', 'COSE', 'SCITT', 'A2A', 'JWK']) {
      expect(families, `lane family ${family}`).toContain(family);
    }
    for (const lane of VERIFY_LANES) {
      expect(VERIFY_SAMPLES[lane.id]?.length, `${lane.id} samples`).toBeGreaterThan(0);
    }
  });

  it('every sample with an expected digest verifies', async () => {
    for (const lane of VERIFY_LANES) {
      for (const sample of VERIFY_SAMPLES[lane.id]) {
        if (!sample.expected) continue;
        const result = await verifyPreimage(sampleRequest(lane.id, sample));
        expect(result.comparison, `${lane.id}/${sample.id} comparison`).not.toBeNull();
        expect(result.comparison?.matches, `${lane.id}/${sample.id} matches`).toBe(true);
        expect(result.digest, `${lane.id}/${sample.id} digest`).toMatch(/^[0-9a-f]{64}$/);
        expect(result.canonical.length, `${lane.id}/${sample.id} canonical`).toBeGreaterThan(0);
        expect(result.standard.length).toBeGreaterThan(5);
        expect(result.notes.length).toBeGreaterThan(0);
      }
    }
  });

  it('reports a mismatch when the expected digest is wrong', async () => {
    const sample = VERIFY_SAMPLES.jcs[0];
    const result = await verifyPreimage({
      lane: 'jcs',
      input: sample.input,
      expected: '0'.repeat(64),
    });
    expect(result.comparison?.matches).toBe(false);
    expect(result.comparison?.matchedAgainst).toBe('sha256-hex');
  });

  it('accepts expected digests as sha256: hex, base64url or JWK thumbprint', async () => {
    const digest = '0660eed039e54548312a68f5ebc87b2e4ef77bf8d8fd53e3d4041ab8345a458d';
    expect(compareDigest(`sha256:${digest}`, digest)?.matches).toBe(true);
    expect(compareDigest(digest.toUpperCase(), digest)?.matches).toBe(true);
    const base64url = Buffer.from(digest, 'hex').toString('base64url');
    const b64 = compareDigest(base64url, digest);
    expect(b64?.matches).toBe(true);
    expect(b64?.matchedAgainst).toBe('sha256-base64url');
    const jwk = VERIFY_SAMPLES.jwk[0];
    expect(compareDigest(jwk.expected, 'a'.repeat(64), jwk.expected)?.matchedAgainst).toBe('thumbprint');
    expect(compareDigest('not-a-digest', digest)?.matches).toBe(false);
    expect(compareDigest('', digest)).toBeNull();
  });

  it('refuses a duplicate JSON key in the strict JCS lane', async () => {
    const sample = VERIFY_SAMPLES.jcs.find((item) => item.id === 'duplicate-key-refused')!;
    await expect(
      verifyPreimage({ lane: 'jcs', input: sample.input, expected: sample.expected }),
    ).rejects.toThrow(/duplicate/i);
  });

  it('C14N with comments keeps comments and hashes the displayed canonical bytes', async () => {
    const plain = VERIFY_SAMPLES.c14n.find((item) => item.id === 'record-c14n')!;
    const withComments = VERIFY_SAMPLES.c14n.find((item) => item.id === 'record-c14n-with-comments')!;
    const a = await verifyPreimage(sampleRequest('c14n', plain));
    const b = await verifyPreimage(sampleRequest('c14n', withComments));
    expect(a.canonical).not.toContain('<!--');
    expect(b.canonical).toContain('<!--');
    expect(b.digest).toBe(await sha256Hex(b.canonical));
    expect(b.digest).not.toBe(a.digest);
    expect(b.comparison?.matches).toBe(true);
  });

  it('exclusive C14N applies the InclusiveNamespaces PrefixList', async () => {
    const withPrefixes = VERIFY_SAMPLES['exclusive-c14n'].find((item) => item.id === 'exclusive-prefixes')!;
    const without = VERIFY_SAMPLES['exclusive-c14n'].find((item) => item.id === 'exclusive-no-prefixes')!;
    const a = await verifyPreimage(sampleRequest('exclusive-c14n', withPrefixes));
    const b = await verifyPreimage(sampleRequest('exclusive-c14n', without));
    expect(a.canonical).not.toContain('unused');
    expect(a.canonical).toContain('xmlns:ext');
    expect(b.canonical).toContain('xmlns:ext="urn:example:ext"');
    expect(a.digest).not.toBe(b.digest);
  });

  it('C14N subset requires an XPath selection', async () => {
    const sample = VERIFY_SAMPLES['c14n-subset'][0];
    await expect(verifyPreimage({ lane: 'c14n-subset', input: sample.input })).rejects.toThrow(/XPath/i);
    const result = await verifyPreimage(sampleRequest('c14n-subset', sample));
    expect(result.canonical).toBe('<keep id="k1">signed <em>content</em></keep>');
    expect(result.comparison?.matches).toBe(true);
  });

  it('RDFC-1.0 relabels blank nodes and sorts statements', async () => {
    const sample = VERIFY_SAMPLES.rdfc[0];
    const result = await verifyPreimage(sampleRequest('rdfc', sample));
    expect(result.canonical).toContain('_:c14n0');
    expect(result.canonical).toContain('_:c14n1');
    expect(result.canonical.split('\n').filter(Boolean)).toHaveLength(2);
  });

  it('deterministic CBOR sorts COSE map keys and exposes hex + base64 output', async () => {
    const sample = VERIFY_SAMPLES.cbor.find((item) => item.id === 'cose-protected-header')!;
    const result = await verifyPreimage(sampleRequest('cbor', sample));
    expect(result.canonical).toBe('a263616c6726636b6964656b65792d31');
    expect(result.canonicalBase64).toBe(Buffer.from(result.canonical, 'hex').toString('base64'));
    expect(result.comparison?.matches).toBe(true);
    await expect(verifyPreimage({ lane: 'cbor', input: '!!' })).rejects.toThrow(/hex|base64/i);
  });

  it('JWS signing input is header.payload in base64url', async () => {
    const sample = VERIFY_SAMPLES.jws[0];
    const result = await verifyPreimage(sampleRequest('jws', sample));
    const parts = result.canonical.split('.');
    expect(parts).toHaveLength(2);
    expect(parts[0]).toBe(Buffer.from('{"alg":"ES256","typ":"JOSE"}').toString('base64url'));
    const decodedPayload = JSON.parse(
      Buffer.from(parts[1].replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'),
    );
    expect(decodedPayload).toEqual(JSON.parse(sample.secondary!));
    expect(result.canonical.startsWith(`${parts[0]}.`)).toBe(true);
    expect(result.comparison?.matches).toBe(true);
    await expect(verifyPreimage({ lane: 'jws', input: '{"alg":"ES256"}' })).rejects.toThrow(/payload/i);
  });

  it('JWK thumbprint ignores private and metadata members', async () => {
    const sample = VERIFY_SAMPLES.jwk[0];
    const result = await verifyPreimage(sampleRequest('jwk', sample));
    expect(result.altDigest).toBe(sample.expected);
    expect(result.altDigest).not.toMatch(/=/);
    expect(result.canonical).not.toContain('ignored-private-member');
    expect(result.canonical).not.toContain('"kid"');
    expect(result.comparison?.matchedAgainst).toBe('thumbprint');
  });
});

describe('document diff and schema overlay', () => {
  it('every format has samples and supported profiles', () => {
    for (const format of DIFF_FORMATS) {
      expect(DIFF_SAMPLES.some((sample) => sample.format === format.id), format.id).toBe(true);
      expect(PROFILES_BY_FORMAT[format.id].length).toBeGreaterThan(0);
      for (const profile of PROFILES_BY_FORMAT[format.id]) {
        expect(DIFF_PROFILES).toContain(profile);
      }
    }
  });

  it('XML invoice: structural + semantic diff with @id matching and valid XSD on both sides', async () => {
    const sample = DIFF_SAMPLES.find((item) => item.id === 'xml-invoice')!;
    const result = await runDocumentDiff(diffRequest(sample));
    expect(result.error).toBeNull();
    expect(result.wasmSupported).toBe(true);
    expect(result.structural).not.toBeNull();
    expect(result.structural?.equivalent).toBe(false);
    expect(result.structural!.differences.length).toBeGreaterThan(0);
    expect(result.semantic).not.toBeNull();
    const types = result.semantic!.operations.map((op) => op.type);
    expect(types).toEqual(expect.arrayContaining(['move', 'update', 'insert']));
    expect(result.schema.dialect).toBe('xsd');
    expect(result.schema.applied).toBe(true);
    expect(result.schema.a?.valid).toBe(true);
    expect(result.schema.b?.valid).toBe(true);
    expect(result.notes.join(' ')).toMatch(/schema-aware diff/i);
  });

  it('XML schema violation: XSD finds the dropped buyer and bad amount', async () => {
    const sample = DIFF_SAMPLES.find((item) => item.id === 'xml-invoice-schema-break')!;
    const result = await runDocumentDiff(diffRequest(sample));
    expect(result.structural?.equivalent).toBe(false);
    expect(result.schema.applied).toBe(true);
    expect(result.schema.a?.valid).toBe(true);
    expect(result.schema.b?.valid).toBe(false);
    const findings = result.schema.b!.errors.join('\n');
    expect(findings).toMatch(/buyer|content model/i);
    expect(findings).toMatch(/amount|lexical/i);
  });

  it('JSON invoice: structural + semantic diff with id matching and valid JSON Schema', async () => {
    const sample = DIFF_SAMPLES.find((item) => item.id === 'json-invoice')!;
    const result = await runDocumentDiff(diffRequest(sample));
    expect(result.error).toBeNull();
    expect(result.structural?.equivalent).toBe(false);
    expect(result.semantic).not.toBeNull();
    const types = result.semantic!.operations.map((op) => op.type);
    expect(types).toEqual(expect.arrayContaining(['move', 'update', 'insert']));
    expect(result.semantic!.matcher.keyedMatches).toBeGreaterThan(0);
    expect(result.schema.dialect).toBe('json-schema');
    expect(result.schema.a?.valid).toBe(true);
    expect(result.schema.b?.valid).toBe(true);
  });

  it('JSON schema violation: JSON Schema overlay reports the missing buyer and wrong amount type', async () => {
    const sample = DIFF_SAMPLES.find((item) => item.id === 'json-invoice-schema-break')!;
    const result = await runDocumentDiff(diffRequest(sample));
    expect(result.schema.applied).toBe(true);
    expect(result.schema.a?.valid).toBe(true);
    expect(result.schema.b?.valid).toBe(false);
    const findings = result.schema.b!.errors.join('\n');
    expect(findings).toMatch(/buyer/);
    expect(findings).toMatch(/amount/);
    expect(findings).toMatch(/expected type number/i);
  });

  it('HTML: semantic diff runs; schema overlay explains it is not covered', async () => {
    const sample = DIFF_SAMPLES.find((item) => item.id === 'html-article')!;
    const result = await runDocumentDiff({ ...diffRequest(sample), schema: undefined });
    expect(result.error).toBeNull();
    expect(result.structural?.equivalent).toBe(false);
    expect(result.semantic).not.toBeNull();
    expect(result.schema.schemaProvided).toBe(false);
    const withSchema = await runSchemaOverlay({ ...diffRequest(sample), schema: '<xs:schema/>' });
    expect(withSchema.applied).toBe(false);
    expect(withSchema.message).toMatch(/HTML/);
  });

  it('YAML is refused by the published wasm bundle with the exact package error', async () => {
    const sample = DIFF_SAMPLES.find((item) => item.id === 'yaml-invoice')!;
    const result = await runDocumentDiff(diffRequest(sample));
    expect(result.wasmSupported).toBe(false);
    expect(result.structural).toBeNull();
    expect(result.semantic).toBeNull();
    expect(result.error).toMatch(
      /Unsupported format: yaml is not available in the wasm bundle/i,
    );
    expect(result.error).toContain('yeptris');
    expect(result.schema.applied).toBe(false);
    expect(result.notes.join(' ')).toMatch(/refus/i);
  });

  it('TOML invoice: structural and semantic diff run in the published wasm bundle', async () => {
    const sample = DIFF_SAMPLES.find((item) => item.id === 'toml-invoice')!;
    const result = await runDocumentDiff(diffRequest(sample));
    expect(result.wasmSupported).toBe(true);
    expect(result.error).toBeNull();
    expect(result.structural).not.toBeNull();
    expect(result.structural?.equivalent).toBe(false);
    expect(result.structural!.differences.length).toBeGreaterThan(0);
    expect(result.semantic).not.toBeNull();
    expect(result.schema.applied).toBe(false);
  });

  it('structural-only diff leaves the semantic result null', async () => {
    const sample = DIFF_SAMPLES.find((item) => item.id === 'xml-invoice')!;
    const result = await runDocumentDiff({ ...diffRequest(sample), semantic: false });
    expect(result.structural).not.toBeNull();
    expect(result.semantic).toBeNull();
    expect(result.semanticError).toBeNull();
  });
});

describe('JSON Schema subset validator', () => {
  const schema = JSON.stringify({
    type: 'object',
    required: ['name', 'items'],
    additionalProperties: false,
    properties: {
      name: { type: 'string' },
      count: { type: 'integer', enum: [1, 2, 3] },
      items: {
        type: 'array',
        items: {
          type: 'object',
          required: ['id'],
          additionalProperties: false,
          properties: { id: { type: 'string' } },
        },
      },
    },
  });

  it('accepts a conforming document', () => {
    const verdict = validateJsonSchemaSubset(
      schema,
      JSON.stringify({ name: 'x', count: 2, items: [{ id: 'a' }, { id: 'b' }] }),
    );
    expect(verdict).toEqual({ valid: true, errors: [] });
  });

  it('rejects missing, extra, mistyped and enum violations', () => {
    const verdict = validateJsonSchemaSubset(
      schema,
      JSON.stringify({
        name: 7,
        count: 4,
        extra: true,
        items: [{ id: 'a' }, { nope: 1 }],
      }),
    );
    expect(verdict.valid).toBe(false);
    const text = verdict.errors.join('\n');
    expect(text).toMatch(/missing required property "items"|expected type string/);
    expect(text).toMatch(/not one of the allowed enum/);
    expect(text).toMatch(/additional property "extra"/);
    expect(text).toMatch(/missing required property "id"/);
    expect(text).toMatch(/additional property "nope"/);
  });

  it('reports malformed schema or document JSON', () => {
    expect(validateJsonSchemaSubset('{', '{}').errors[0]).toMatch(/schema JSON/);
    expect(validateJsonSchemaSubset('{}', '{').errors[0]).toMatch(/document JSON/);
  });
});

describe('downloadable report', () => {
  it('packages verify and diff results into a deterministic JSON report', async () => {
    const verifySample = VERIFY_SAMPLES.jcs[0];
    const verify = await verifyPreimage(sampleRequest('jcs', verifySample));
    const diffSample = DIFF_SAMPLES.find((item) => item.id === 'json-invoice')!;
    const diff = await runDocumentDiff(diffRequest(diffSample));
    const report = JSON.parse(
      buildReport(
        {
          packageVersion: VERSIONS.canonTs,
          wasmVersion: '0.1.13',
          verify: {
            request: sampleRequest('jcs', verifySample),
            result: verify,
            error: null,
          },
          diff: {
            request: diffRequest(diffSample),
            result: diff,
            error: null,
          },
        },
        new Date('2027-01-02T00:00:00.000Z'),
      ),
    );
    expect(report.schema).toBe('moxml-canon-playground-report/1');
    expect(report.generatedAt).toBe('2027-01-02T00:00:00.000Z');
    expect(report.clientSideOnly).toBe(true);
    expect(report.offline).toBe(true);
    expect(report.packageVersion).toBe(VERSIONS.canonTs);
    expect(report.wasmVersion).toBe('0.1.13');
    expect(report.verify.result.digest).toBe(verify.digest);
    expect(report.verify.result.comparison.matches).toBe(true);
    expect(report.diff.request.format).toBe('json');
    expect(report.diff.result.structural.equivalent).toBe(false);
    expect(report.diff.result.schema.a.valid).toBe(true);
    expect(report.diff.result.semantic.operations.length).toBeGreaterThan(0);
  });

  it('records a refusal report for an unsupported format', async () => {
    const sample = DIFF_SAMPLES.find((item) => item.id === 'yaml-invoice')!;
    const diff = await runDocumentDiff(diffRequest(sample));
    const report = JSON.parse(
      buildReport(
        {
          packageVersion: VERSIONS.canonTs,
          wasmVersion: null,
          diff: { request: diffRequest(sample), result: diff, error: null },
        },
        new Date('2027-01-02T00:00:00.000Z'),
      ),
    );
    expect(report.verify).toBeNull();
    expect(report.diff.result.error).toMatch(/Unsupported format: yaml/);
  });
});
