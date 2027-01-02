import {
  CanonError,
  agentPayloadDigest,
  agentPayloadJcsPreimage,
  agentPayloadJwkThumbprint,
  agentPayloadJwkThumbprintPreimage,
  agentPayloadJwsSigningInput,
  canonicalDigest,
  canonicalForm,
  cborCanonicalDigest,
  cborCanonicalForm,
  diff,
  init,
  rdfcCanonicalDigest,
  rdfcCanonicalize,
  semanticDiffOptions,
  version as canonWasmVersion,
  xmlC14nSubset,
  xmlExclusiveC14n,
} from '@moxml/canon';
import type { ComparisonResult, Format, Profile, SemanticDiffResult } from '@moxml/canon';

// ————— Verify (preimage) lanes —————

export type VerifyLaneId =
  | 'jcs'
  | 'c14n'
  | 'exclusive-c14n'
  | 'c14n-subset'
  | 'rdfc'
  | 'cbor'
  | 'jws'
  | 'jwk';

export interface VerifyLaneInfo {
  id: VerifyLaneId;
  label: string;
  standard: string;
  families: string[];
  description: string;
  inputLabel: string;
  inputHint: string;
  secondaryLabel?: string;
  secondaryHint?: string;
  showWithComments?: boolean;
  showInclusivePrefixes?: boolean;
  outputLabel: string;
  digestLabel: string;
  notes: string[];
}

export const VERIFY_LANES: VerifyLaneInfo[] = [
  {
    id: 'jcs',
    label: 'JCS — RFC 8785 / OSTERA TS 1000',
    standard: 'JSON Canonicalization Scheme',
    families: ['JCS', 'A2A', 'SCITT', 'Data Integrity'],
    description:
      'Strict JCS preimage of a JSON payload: UTF-16 code-unit key sort, ECMAScript number serialization, no insignificant whitespace.',
    inputLabel: 'JSON payload',
    inputHint: 'A JSON object or value. Duplicate keys, lone surrogates, non-finite numbers and integers beyond 2^53 are refused.',
    outputLabel: 'JCS canonical preimage',
    digestLabel: 'SHA-256 of the JCS preimage',
    notes: [
      'Strict agent-payload JCS — the preimage format used by A2A Agent Cards, SCITT signed statements, JWS payloads and Verifiable Credential Data Integrity.',
      'Refusals are CanonError instances from the wasm bundle, not silent rewrites.',
    ],
  },
  {
    id: 'c14n',
    label: 'C14N 1.1 — XML',
    standard: 'W3C Canonical XML 1.1',
    families: ['XMLDSig', 'XAdES'],
    description:
      'Inclusive C14N 1.1 of a whole XML document: attributes and namespaces sorted, superfluous namespace declarations removed, empty elements written long-form.',
    inputLabel: 'XML document',
    inputHint: 'A well-formed XML document.',
    showWithComments: true,
    outputLabel: 'Canonical XML (C14N 1.1)',
    digestLabel: 'SHA-256 of the canonical XML',
    notes: [
      'With comments unchecked, the canonical form drops comment nodes; the digest is canon canonicalDigest("xml", …).',
      'With comments checked, the digest is SHA-256 over the displayed canonical bytes including comments.',
    ],
  },
  {
    id: 'exclusive-c14n',
    label: 'Exclusive C14N — XMLDSig',
    standard: 'W3C Exclusive XML Canonicalization 1.0',
    families: ['XMLDSig', 'XAdES'],
    description:
      'Exclusive canonicalization for a whole document or an XPath-selected node-set, with an optional InclusiveNamespaces PrefixList.',
    inputLabel: 'XML document',
    inputHint: 'A well-formed XML document.',
    secondaryLabel: 'XPath selection (optional)',
    secondaryHint: 'Leave empty for the whole document, or provide e.g. //ds:SignedInfo.',
    showWithComments: true,
    showInclusivePrefixes: true,
    outputLabel: 'Exclusive canonical XML',
    digestLabel: 'SHA-256 of the exclusive canonical XML',
    notes: [
      'InclusiveNamespaces PrefixList accepts #default or bare prefixes separated by commas or spaces.',
      'The published wasm bundle exposes xmlExclusiveC14n; the digest shown is SHA-256 of the returned canonical bytes.',
    ],
  },
  {
    id: 'c14n-subset',
    label: 'C14N 1.1 subset — XPath',
    standard: 'W3C Canonical XML 1.1 (node-set)',
    families: ['XMLDSig', 'XAdES'],
    description: 'Canonical XML 1.1 over the node-set selected by an XPath expression.',
    inputLabel: 'XML document',
    inputHint: 'A well-formed XML document.',
    secondaryLabel: 'XPath selection (required)',
    secondaryHint: 'For example //keep or //ds:SignedInfo.',
    showWithComments: true,
    outputLabel: 'Canonical XML subset',
    digestLabel: 'SHA-256 of the canonical subset',
    notes: [
      'The subset is serialized without the surrounding document; only the selected nodes are canonicalized.',
      'The digest shown is SHA-256 of the returned canonical bytes.',
    ],
  },
  {
    id: 'rdfc',
    label: 'RDFC-1.0 — N-Quads',
    standard: 'W3C RDF Dataset Canonicalization 1.0',
    families: ['RDF', 'JSON-LD Data Integrity'],
    description:
      'Canonical N-Quads over an N-Quads dataset: deterministic blank-node relabelling (_:c14n0 …) and code-point statement ordering.',
    inputLabel: 'N-Quads dataset',
    inputHint: 'One N-Quad statement per line (IRIs, literals, blank nodes).',
    outputLabel: 'Canonical N-Quads (RDFC-1.0)',
    digestLabel: 'SHA-256 of the canonical N-Quads',
    notes: [
      'Equivalent datasets with different blank-node labels produce the same canonical form and digest.',
      'Hazard limits in the wasm bundle refuse poison graphs and malformed N-Quads with CanonError.',
    ],
  },
  {
    id: 'cbor',
    label: 'Deterministic CBOR — COSE / C2PA / SCITT',
    standard: 'RFC 8949 §4.2.1 deterministic encoding',
    families: ['COSE', 'C2PA', 'SCITT', 'WebAuthn'],
    description:
      'Deterministic CBOR encoding: preferred integer/length/tag forms, definite lengths, bytewise-sorted map keys and shortest float forms.',
    inputLabel: 'CBOR document (hex or base64)',
    inputHint: 'Hex bytes (e.g. a2636b6964…) or base64/base64url; prefix b64: to force base64 when the text is ambiguous.',
    outputLabel: 'Deterministic CBOR (hex)',
    digestLabel: 'SHA-256 of the deterministic CBOR bytes',
    notes: [
      'Canonicalizes any well-formed CBOR map — a COSE_Sign1 protected header, a C2PA claim map or a SCITT receipt structure — to RFC 8949 §4.2.1 deterministic bytes.',
      'Gap in the published @moxml/canon wasm bundle: it exposes generic deterministic CBOR and its digest, not a COSE_Sign1/SCITT/C2PA envelope parser.',
    ],
  },
  {
    id: 'jws',
    label: 'JWS signing input — A2A / SCITT',
    standard: 'RFC 7515 §5.1 over RFC 8785 JCS',
    families: ['A2A', 'SCITT', 'JWS'],
    description:
      'JWS signing input: BASE64URL(UTF8(JCS(header))) || "." || BASE64URL(UTF8(JCS(payload))).',
    inputLabel: 'Protected header JSON',
    inputHint: 'A JSON object with alg and optional typ/kid; it is JCS-canonicalized before base64url encoding.',
    secondaryLabel: 'Payload JSON',
    secondaryHint: 'The JSON payload (for example an A2A Agent Card or a SCITT signed statement).',
    outputLabel: 'JWS signing input',
    digestLabel: 'SHA-256 of the signing input (ASCII bytes)',
    notes: [
      'The signing input is the exact byte sequence a JWS signature covers; signature generation and verification stay with your crypto library.',
      'Gap in the published @moxml/canon wasm bundle: it composes JWS input from JCS and base64url; it does not parse or verify JWS envelopes.',
    ],
  },
  {
    id: 'jwk',
    label: 'JWK thumbprint — RFC 7638',
    standard: 'RFC 7638 JSON Web Key Thumbprint',
    families: ['JWK', 'JWS', 'A2A', 'SCITT'],
    description:
      'RFC 7638 thumbprint: select the required members for kty, JCS-canonicalize them, SHA-256 the preimage and base64url-encode without padding.',
    inputLabel: 'JWK JSON',
    inputHint: 'A JSON Web Key (RSA, EC, OKP or oct). Private and metadata members such as d, use and kid are ignored.',
    outputLabel: 'Canonical JWK preimage',
    digestLabel: 'SHA-256 of the JWK preimage (hex)',
    notes: [
      'The expected value may be the base64url thumbprint or the lowercase SHA-256 hex digest of the preimage.',
      'The published @moxml/canon wasm bundle composes JWK thumbprints over jcsCanonicalize and the JSON digest primitive.',
    ],
  },
];

// ————— Digest comparison helpers —————

export interface DigestComparison {
  expected: string;
  normalized: string;
  matches: boolean;
  matchedAgainst: 'sha256-hex' | 'sha256-base64url' | 'thumbprint' | 'unrecognized';
}

export async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesToHex(bytes: Uint8Array): string {
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function normalizeBase64Url(value: string): string {
  return value.trim().replace(/\s+/g, '').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeBase64Url(value: string, label = 'base64'): Uint8Array {
  const cleaned = value.trim().replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (cleaned.length === 0) throw new Error(`Empty ${label} input.`);
  const padded = cleaned + '='.repeat((4 - (cleaned.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error(`Invalid ${label} input.`);
  }
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function tryDecodeBase64Url(value: string): Uint8Array | null {
  try {
    return decodeBase64Url(value);
  } catch {
    return null;
  }
}

export function compareDigest(
  expected: string | undefined,
  digestHex: string,
  altDigest?: string,
): DigestComparison | null {
  const raw = (expected ?? '').trim();
  if (!raw) return null;
  const withoutPrefix = raw.replace(/^sha256:/i, '').replace(/^0x/i, '').trim();
  const hex = withoutPrefix.toLowerCase();
  if (/^[0-9a-f]{64}$/.test(hex)) {
    return {
      expected: raw,
      normalized: hex,
      matches: hex === digestHex.toLowerCase(),
      matchedAgainst: 'sha256-hex',
    };
  }
  if (altDigest && normalizeBase64Url(raw) === normalizeBase64Url(altDigest)) {
    return {
      expected: raw,
      normalized: normalizeBase64Url(raw),
      matches: true,
      matchedAgainst: 'thumbprint',
    };
  }
  const decoded = tryDecodeBase64Url(withoutPrefix);
  if (decoded && decoded.length === 32) {
    const decodedHex = bytesToHex(decoded);
    return {
      expected: raw,
      normalized: decodedHex,
      matches: decodedHex === digestHex.toLowerCase(),
      matchedAgainst: 'sha256-base64url',
    };
  }
  return {
    expected: raw,
    normalized: raw,
    matches: false,
    matchedAgainst: 'unrecognized',
  };
}

function decodeCborInput(text: string): Uint8Array {
  let value = text.trim();
  if (!value) throw new Error('Enter a CBOR document as hex or base64.');
  let mode: 'hex' | 'base64' | 'auto' = 'auto';
  if (/^hex:/i.test(value)) {
    mode = 'hex';
    value = value.replace(/^hex:/i, '').trim();
  } else if (/^(?:b64|base64):/i.test(value)) {
    mode = 'base64';
    value = value.replace(/^(?:b64|base64):/i, '').trim();
  }
  const compact = value.replace(/\s+/g, '');
  if (mode === 'hex' || (mode === 'auto' && /^[0-9a-fA-F]+$/.test(compact) && compact.length % 2 === 0)) {
    if (!/^[0-9a-fA-F]+$/.test(compact) || compact.length % 2 !== 0) {
      throw new Error('Invalid hex CBOR input (expected an even number of hex digits).');
    }
    const out = new Uint8Array(compact.length / 2);
    for (let i = 0; i < out.length; i++) {
      out[i] = Number.parseInt(compact.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
  }
  return decodeBase64Url(value, 'base64');
}

// ————— Verification —————

export interface VerifyRequest {
  lane: VerifyLaneId;
  input: string;
  secondary?: string;
  inclusivePrefixes?: string;
  withComments?: boolean;
  expected?: string;
}

export interface VerifyResult {
  lane: VerifyLaneId;
  laneLabel: string;
  standard: string;
  families: string[];
  canonical: string;
  canonicalLabel: string;
  canonicalBase64?: string;
  digest: string;
  digestLabel: string;
  altDigest?: string;
  altDigestLabel?: string;
  comparison: DigestComparison | null;
  notes: string[];
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export async function initCanonPlayground(): Promise<string> {
  await init();
  return canonWasmVersion();
}

export function isCanonRefusal(error: unknown): boolean {
  return error instanceof CanonError || (error instanceof Error && error.name === 'CanonError');
}

export async function verifyPreimage(request: VerifyRequest): Promise<VerifyResult> {
  const info = VERIFY_LANES.find((lane) => lane.id === request.lane);
  if (!info) throw new Error(`Unknown verify lane: ${request.lane}`);
  const input = request.input ?? '';
  const notes: string[] = [];
  let canonical = '';
  let canonicalBase64: string | undefined;
  let digest = '';
  let altDigest: string | undefined;
  let altDigestLabel: string | undefined;
  let digestLabel = info.digestLabel;

  switch (request.lane) {
    case 'jcs': {
      if (!input.trim()) throw new Error('Enter a JSON payload.');
      canonical = await agentPayloadJcsPreimage(input);
      digest = await agentPayloadDigest(input);
      break;
    }
    case 'c14n': {
      if (!input.trim()) throw new Error('Enter an XML document.');
      const withComments = Boolean(request.withComments);
      canonical = await canonicalForm('xml', input, { withComments });
      if (withComments) {
        digest = await sha256Hex(canonical);
        notes.push(
          'canonicalDigest("xml", …) always hashes the comment-free form, so the digest here is SHA-256 of the displayed canonical bytes including comments.',
        );
      } else {
        digest = await canonicalDigest('xml', input);
      }
      break;
    }
    case 'exclusive-c14n': {
      if (!input.trim()) throw new Error('Enter an XML document.');
      const prefixes = (request.inclusivePrefixes ?? '')
        .split(/[,\s]+/)
        .map((prefix) => prefix.trim())
        .filter(Boolean);
      const xpath = (request.secondary ?? '').trim() || null;
      canonical = await xmlExclusiveC14n(input, {
        withComments: Boolean(request.withComments),
        inclusiveNsPrefixes: prefixes,
        xpath,
      });
      digest = await sha256Hex(canonical);
      break;
    }
    case 'c14n-subset': {
      if (!input.trim()) throw new Error('Enter an XML document.');
      const xpath = (request.secondary ?? '').trim();
      if (!xpath) throw new Error('C14N subset canonicalization needs an XPath selection in the second field.');
      canonical = await xmlC14nSubset(input, xpath, { withComments: Boolean(request.withComments) });
      digest = await sha256Hex(canonical);
      break;
    }
    case 'rdfc': {
      if (!input.trim()) throw new Error('Enter an N-Quads dataset.');
      canonical = await rdfcCanonicalize(input);
      digest = await rdfcCanonicalDigest(input);
      break;
    }
    case 'cbor': {
      const bytes = decodeCborInput(input);
      const canonicalBytes = await cborCanonicalForm(bytes);
      canonical = bytesToHex(canonicalBytes);
      canonicalBase64 = bytesToBase64(canonicalBytes);
      digest = await cborCanonicalDigest(bytes);
      notes.push('Output is the deterministic encoding; verification compares SHA-256 of those bytes.');
      break;
    }
    case 'jws': {
      if (!input.trim()) throw new Error('Enter the protected header JSON.');
      const payload = request.secondary ?? '';
      if (!payload.trim()) throw new Error('Enter the JWS payload JSON in the second field.');
      canonical = await agentPayloadJwsSigningInput(input, payload);
      digest = await sha256Hex(canonical);
      digestLabel = 'SHA-256 of the ASCII signing input';
      notes.push('The signing input is ASCII; its SHA-256 is shown as a stable fingerprint.');
      break;
    }
    case 'jwk': {
      if (!input.trim()) throw new Error('Enter a JWK JSON object.');
      canonical = await agentPayloadJwkThumbprintPreimage(input);
      altDigest = await agentPayloadJwkThumbprint(input);
      altDigestLabel = 'JWK thumbprint (base64url)';
      digest = await sha256Hex(canonical);
      notes.push('The RFC 7638 thumbprint is the unpadded base64url encoding of the hex digest above.');
      break;
    }
    default:
      throw new Error(`Unsupported verify lane: ${String(request.lane)}`);
  }

  const comparison = compareDigest(request.expected, digest, altDigest);
  return {
    lane: info.id,
    laneLabel: info.label,
    standard: info.standard,
    families: info.families,
    canonical,
    canonicalLabel: info.outputLabel,
    canonicalBase64,
    digest,
    digestLabel,
    altDigest,
    altDigestLabel,
    comparison,
    notes: [...info.notes, ...notes],
  };
}

// ————— Diff + schema-aware overlay —————

export type DiffFormat = 'xml' | 'json' | 'html' | 'yaml' | 'toml';
export type SchemaDialect = 'auto' | 'xsd' | 'json-schema';

export interface DiffFormatInfo {
  id: DiffFormat;
  label: string;
  wasmSupported: boolean;
  note: string;
}

export const DIFF_FORMATS: DiffFormatInfo[] = [
  { id: 'xml', label: 'XML', wasmSupported: true, note: 'C14N, XSD validation and structural/semantic diff run in the wasm bundle.' },
  { id: 'json', label: 'JSON', wasmSupported: true, note: 'JCS, JSON Schema overlay and structural/semantic diff run in the wasm bundle.' },
  { id: 'html', label: 'HTML', wasmSupported: true, note: 'HTML canonical form and semantic diff run in the wasm bundle.' },
  {
    id: 'yaml',
    label: 'YAML',
    wasmSupported: false,
    note: 'Refused in the published @moxml/canon wasm bundle: the yeptris YAML engine has no freestanding wasm build.',
  },
  {
    id: 'toml',
    label: 'TOML',
    wasmSupported: false,
    note: 'Refused in the published @moxml/canon wasm bundle: the teptris TOML engine has no freestanding wasm build.',
  },
];

export const DIFF_PROFILES: Profile[] = ['default', 'strict', 'spec_friendly', 'rendered', 'content_only'];

export const PROFILES_BY_FORMAT: Record<DiffFormat, Profile[]> = {
  xml: ['default', 'strict', 'spec_friendly', 'rendered', 'content_only'],
  json: ['default', 'strict', 'spec_friendly', 'content_only'],
  html: ['default', 'strict', 'spec_friendly', 'rendered', 'content_only'],
  yaml: ['default', 'strict', 'spec_friendly', 'content_only'],
  toml: ['default', 'strict', 'spec_friendly', 'content_only'],
};

export interface SchemaVerdict {
  valid: boolean;
  errors: string[];
}

export interface SchemaOverlay {
  dialect: 'xsd' | 'json-schema' | 'none';
  applied: boolean;
  schemaProvided: boolean;
  a: SchemaVerdict | null;
  b: SchemaVerdict | null;
  message: string;
}

export interface DiffRequest {
  format: DiffFormat;
  first: string;
  second: string;
  profile: Profile;
  semantic: boolean;
  matchBy?: string;
  schema?: string;
  schemaDialect?: SchemaDialect;
}

export interface DiffRun {
  format: DiffFormat;
  formatLabel: string;
  profile: Profile;
  semanticRequested: boolean;
  wasmSupported: boolean;
  error: string | null;
  semanticError: string | null;
  structural: ComparisonResult | null;
  semantic: SemanticDiffResult | null;
  schema: SchemaOverlay;
  notes: string[];
}

function jsonTypeOf(value: unknown): string {
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  return typeof value;
}

function matchesJsonType(expected: unknown, value: unknown): boolean {
  const actual = jsonTypeOf(value);
  const types = Array.isArray(expected) ? expected : [expected];
  return types.some((type) => {
    if (type === actual) return true;
    if (type === 'integer') return typeof value === 'number' && Number.isInteger(value);
    return false;
  });
}

function validateJsonSchemaValue(schema: unknown, value: unknown, path: string, errors: string[]): void {
  if (schema === true || schema === undefined || schema === null) return;
  if (schema === false) {
    errors.push(`${path || '/'}: schema forbids any value`);
    return;
  }
  if (typeof schema !== 'object' || Array.isArray(schema)) return;
  const node = schema as Record<string, unknown>;
  if (node.type !== undefined && !matchesJsonType(node.type, value)) {
    const expected = Array.isArray(node.type) ? node.type.join('|') : String(node.type);
    errors.push(`${path || '/'}: expected type ${expected}, got ${jsonTypeOf(value)}`);
    return;
  }
  if (Array.isArray(node.enum)) {
    const serialized = JSON.stringify(value);
    if (!node.enum.some((candidate) => JSON.stringify(candidate) === serialized)) {
      errors.push(`${path || '/'}: value is not one of the allowed enum values`);
    }
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    const object = value as Record<string, unknown>;
    if (Array.isArray(node.required)) {
      for (const key of node.required) {
        if (typeof key === 'string' && !(key in object)) {
          errors.push(`${path || '/'}: missing required property "${key}"`);
        }
      }
    }
    const properties =
      node.properties && typeof node.properties === 'object' && !Array.isArray(node.properties)
        ? (node.properties as Record<string, unknown>)
        : {};
    for (const [key, childSchema] of Object.entries(properties)) {
      if (key in object) {
        const childPath = `${path}/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`;
        validateJsonSchemaValue(childSchema, object[key], childPath, errors);
      }
    }
    if (node.additionalProperties === false) {
      for (const key of Object.keys(object)) {
        if (!(key in properties)) {
          errors.push(`${path || '/'}: additional property "${key}" is not allowed`);
        }
      }
    }
  }
  if (Array.isArray(value) && node.items !== undefined) {
    if (Array.isArray(node.items)) {
      node.items.forEach((childSchema, index) => {
        if (index < value.length) {
          validateJsonSchemaValue(childSchema, value[index], `${path}/${index}`, errors);
        }
      });
    } else {
      value.forEach((item, index) => {
        validateJsonSchemaValue(node.items, item, `${path}/${index}`, errors);
      });
    }
  }
}

/**
 * Client-side validator for the JSON Schema 2020-12 subset used by the demo:
 * type, integer, enum, required, properties, additionalProperties and items.
 * This is a schema overlay — not a full JSON Schema implementation.
 */
export function validateJsonSchemaSubset(schemaText: string, documentText: string): SchemaVerdict {
  let schema: unknown;
  let document: unknown;
  try {
    schema = JSON.parse(schemaText);
  } catch (error) {
    return { valid: false, errors: [`schema JSON: ${errorMessage(error)}`] };
  }
  try {
    document = JSON.parse(documentText);
  } catch (error) {
    return { valid: false, errors: [`document JSON: ${errorMessage(error)}`] };
  }
  const errors: string[] = [];
  validateJsonSchemaValue(schema, document, '', errors);
  return { valid: errors.length === 0, errors };
}

async function runXsdOverlay(schema: string, first: string, second: string): Promise<SchemaOverlay> {
  try {
    const moxml = await import('@moxml/moxml');
    await Promise.all([moxml.initEngine(), moxml.initModel()]);
    let compiled: Awaited<ReturnType<typeof moxml.compileXsd>>;
    try {
      compiled = await moxml.compileXsd(schema);
    } catch (error) {
      const message = `XSD compile error: ${errorMessage(error)}`;
      return {
        dialect: 'xsd',
        applied: true,
        schemaProvided: true,
        a: { valid: false, errors: [message] },
        b: { valid: false, errors: [message] },
        message: 'The XSD schema did not compile; both documents are marked invalid.',
      };
    }
    try {
      const check = async (xml: string): Promise<SchemaVerdict> => {
        let document: Awaited<ReturnType<typeof moxml.parse>> | null = null;
        try {
          document = await moxml.parse(xml);
          const verdict = compiled.validate(document);
          return { valid: verdict.valid, errors: verdict.errors };
        } catch (error) {
          return { valid: false, errors: [errorMessage(error)] };
        } finally {
          document?.dispose();
        }
      };
      const a = await check(first);
      const b = await check(second);
      return {
        dialect: 'xsd',
        applied: true,
        schemaProvided: true,
        a,
        b,
        message: 'XSD validation runs client-side through @moxml/moxml compileXsd/validate (wasm).',
      };
    } finally {
      compiled.dispose();
    }
  } catch (error) {
    return {
      dialect: 'xsd',
      applied: false,
      schemaProvided: true,
      a: null,
      b: null,
      message: `XSD validator unavailable: ${errorMessage(error)}`,
    };
  }
}

export async function runSchemaOverlay(request: DiffRequest): Promise<SchemaOverlay> {
  const schema = (request.schema ?? '').trim();
  if (!schema) {
    return {
      dialect: 'none',
      applied: false,
      schemaProvided: false,
      a: null,
      b: null,
      message: 'No schema supplied — the diff below is schema-less.',
    };
  }
  if (request.format === 'xml') {
    if (request.schemaDialect === 'json-schema') {
      return {
        dialect: 'none',
        applied: false,
        schemaProvided: true,
        a: null,
        b: null,
        message: 'XML documents use XSD, not JSON Schema.',
      };
    }
    return runXsdOverlay(schema, request.first, request.second);
  }
  if (request.format === 'json') {
    if (request.schemaDialect === 'xsd') {
      return {
        dialect: 'none',
        applied: false,
        schemaProvided: true,
        a: null,
        b: null,
        message: 'JSON documents use JSON Schema, not XSD.',
      };
    }
    return {
      dialect: 'json-schema',
      applied: true,
      schemaProvided: true,
      a: validateJsonSchemaSubset(schema, request.first),
      b: validateJsonSchemaSubset(schema, request.second),
      message:
        'JSON Schema 2020-12 subset validation (type, integer, enum, required, properties, items, additionalProperties) runs client-side.',
    };
  }
  return {
    dialect: 'none',
    applied: false,
    schemaProvided: true,
    a: null,
    b: null,
    message: `The schema overlay is implemented for XML (XSD) and JSON (JSON Schema subset); ${request.format.toUpperCase()} is not covered in this demo.`,
  };
}

export async function runDocumentDiff(request: DiffRequest): Promise<DiffRun> {
  const info = DIFF_FORMATS.find((item) => item.id === request.format);
  const notes: string[] = [];
  if (info && !info.wasmSupported) {
    notes.push(info.note);
    notes.push(
      'The published @moxml/canon wasm bundle refuses YAML and TOML (no freestanding yeptris/teptris build); use the Ruby, Rust or Python canon runtime for those formats.',
    );
  }
  notes.push(
    'Structural diff is canon diff(); semantic diff is canon semanticDiffOptions() with optional identity matching (matchBy).',
  );
  notes.push(
    'Gap in the published @moxml/canon wasm bundle: canon schema-aware diff (canon#545, L3) is Ruby-only and the bundle exports no schema-aware diff API. This page layers XSD / JSON Schema validation alongside the wasm diff instead.',
  );

  const schema = await runSchemaOverlay(request);
  const base = {
    format: request.format,
    formatLabel: info?.label ?? request.format.toUpperCase(),
    profile: request.profile,
    semanticRequested: request.semantic,
    wasmSupported: info?.wasmSupported ?? false,
    schema,
    notes,
  };

  try {
    const format = request.format as Format;
    const structural = await diff(format, request.first, request.second, { profile: request.profile });
    let semantic: SemanticDiffResult | null = null;
    let semanticError: string | null = null;
    if (request.semantic) {
      try {
        const matchBy = (request.matchBy ?? '').trim();
        semantic = await semanticDiffOptions(
          format,
          request.first,
          request.second,
          matchBy ? { profile: request.profile, matchBy } : { profile: request.profile },
        );
      } catch (error) {
        semanticError = errorMessage(error);
      }
    }
    return {
      ...base,
      error: null,
      semanticError,
      structural,
      semantic,
    };
  } catch (error) {
    return {
      ...base,
      error: errorMessage(error),
      semanticError: null,
      structural: null,
      semantic: null,
    };
  }
}

// ————— Downloadable / copyable report —————

export interface PlaygroundReportInput {
  packageVersion: string;
  wasmVersion?: string | null;
  verify?: {
    request: VerifyRequest;
    result: VerifyResult | null;
    error?: string | null;
  } | null;
  diff?: {
    request: DiffRequest;
    result: DiffRun | null;
    error?: string | null;
  } | null;
}

export function buildReport(input: PlaygroundReportInput, now: Date = new Date()): string {
  const report = {
    schema: 'moxml-canon-playground-report/1',
    tool: '@moxml/canon',
    packageVersion: input.packageVersion,
    wasmVersion: input.wasmVersion ?? null,
    generatedAt: now.toISOString(),
    clientSideOnly: true,
    offline: true,
    verify: input.verify
      ? {
          request: input.verify.request,
          error: input.verify.error ?? null,
          result: input.verify.result,
        }
      : null,
    diff: input.diff
      ? {
          request: input.diff.request,
          error: input.diff.error ?? null,
          result: input.diff.result,
        }
      : null,
  };
  return JSON.stringify(report, null, 2);
}
