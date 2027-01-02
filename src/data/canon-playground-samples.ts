import type { Profile } from '@moxml/canon';
import type { DiffFormat, SchemaDialect, VerifyLaneId } from './canon-playground';

/**
 * Preloaded inputs for the /canon/playground verifier and diff demo.
 *
 * Every `expected` digest below was produced by the pinned @moxml/canon
 * package wasm bundle; test/canon-playground.spec.ts re-runs
 * each one against the package so the samples can never drift from the
 * pinned wasm.
 */

export interface VerifySample {
  id: string;
  label: string;
  input: string;
  secondary?: string;
  inclusivePrefixes?: string;
  withComments?: boolean;
  expected?: string;
  note?: string;
}

const A2A_CARD = `{
  "name": "Canon Invoice Agent",
  "url": "https://agent.example.com/a2a",
  "supportedInterfaces": [
    { "url": "https://agent.example.com/a2a", "protocolBinding": "JSONRPC" }
  ],
  "capabilities": { "streaming": false, "pushNotifications": false },
  "skills": [
    { "id": "canonicalize", "name": "Canonicalize structured documents" }
  ]
}`;

const SCITT_STATEMENT = `{
  "issuer": "https://transparency.example/",
  "subject": "https://example.org/artifacts/invoice-1042",
  "payload": {
    "mediaType": "application/xml",
    "digest": "sha256:7cc9439bc34ded31869ca8fec4b8717a0b3a7d715ede1af1620b38b5e19092f6"
  }
}`;

const JWS_HEADER = '{"alg":"ES256","typ":"JOSE"}';

const C14N_XML = `<?xml version="1.0" encoding="UTF-8"?>
<!-- A comment that C14N 1.1 drops unless withComments is selected. -->
<record id="1042" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <dc:title>Ada Lovelace</dc:title>
  <name>Ada Lovelace</name>
</record>
`;

const EXCLUSIVE_XML = `<doc xmlns="urn:example:default" xmlns:ext="urn:example:ext" xmlns:unused="urn:example:unused">
  <ext:header>signed</ext:header>
  <body id="b1">payload</body>
</doc>`;

const SUBSET_XML = `<doc><keep id="k1">signed <em>content</em></keep><drop>outside selection</drop></doc>`;

const RDFC_NQUADS = `_:b1 <http://example.org/vocab#name> "Canon" .
_:b0 <http://example.org/vocab#member> _:b1 .
`;

const JWK_EC = `{
  "kty": "EC",
  "crv": "P-256",
  "x": "f83OJ3D2xF4Lk1M",
  "y": "x_FEzRu9m36HLN_tue659LNpXW6pCyStikYjKIWI5a0",
  "d": "ignored-private-member",
  "use": "sig",
  "kid": "demo-key-1"
}`;

export const VERIFY_SAMPLES: Record<VerifyLaneId, VerifySample[]> = {
  jcs: [
    {
      id: 'a2a-agent-card',
      label: 'A2A Agent Card (JCS preimage)',
      input: A2A_CARD,
      expected: '0660eed039e54548312a68f5ebc87b2e4ef77bf8d8fd53e3d4041ab8345a458d',
      note: 'Indented input; the preimage sorts keys and strips whitespace.',
    },
    {
      id: 'scitt-statement',
      label: 'SCITT signed statement (JCS preimage)',
      input: SCITT_STATEMENT,
      expected: '879b5368a5f94953511c280c26d23c29ec22c8a89d7126240d3ac19fe929dea9',
      note: 'Payload digest points at the C14N sample below.',
    },
    {
      id: 'key-order',
      label: 'RFC 8785 key ordering',
      input: '{"b":2,"a":1}',
      expected: '43258cff783fe7036d8a43033f830adfc60ec037382473548ac742b888292777',
    },
    {
      id: 'duplicate-key-refused',
      label: 'Duplicate key — refused (OSTERA TS 1000 / strict JCS)',
      input: '{"a":1,"a":2}',
      note: 'Strict JCS refuses duplicate object keys instead of silently picking one.',
    },
  ],
  c14n: [
    {
      id: 'record-c14n',
      label: 'Record with namespace and comment',
      input: C14N_XML,
      expected: '7cc9439bc34ded31869ca8fec4b8717a0b3a7d715ede1af1620b38b5e19092f6',
      note: 'Comments dropped, namespace declarations sorted, empty elements written long-form.',
    },
    {
      id: 'record-c14n-with-comments',
      label: 'Record — with comments',
      input: C14N_XML,
      withComments: true,
      expected: '6517e608e131d68bf8f863019bbc011a07e639323b91de1f6797c859d8f79d4d',
      note: 'The digest is SHA-256 over the displayed canonical bytes (with comments).',
    },
  ],
  'exclusive-c14n': [
    {
      id: 'exclusive-prefixes',
      label: 'Exclusive C14N with InclusiveNamespaces PrefixList',
      input: EXCLUSIVE_XML,
      inclusivePrefixes: '#default, ext',
      expected: '348c8bc9c14a22e21172bf231ece47b1dd7429142759e418654792757651c50a',
      note: 'The unused namespace declaration is omitted; the visible prefixes are rendered.',
    },
    {
      id: 'exclusive-no-prefixes',
      label: 'Exclusive C14N without an InclusiveNamespaces list',
      input: EXCLUSIVE_XML,
      inclusivePrefixes: '',
      expected: 'be96c6d0fb8c278039bd853c9cbe16ab83edf77098729c5a4c23337f31c5ab51',
      note: 'Only visibly utilised namespaces are rendered where declared in scope.',
    },
  ],
  'c14n-subset': [
    {
      id: 'keep-subset',
      label: 'C14N 1.1 subset selected by XPath',
      input: SUBSET_XML,
      secondary: '//keep',
      expected: '755cd25e0d6d6d2598f4fa7f9a2df1a09be50f32b8a41f6401a48c36b43ec366',
    },
  ],
  rdfc: [
    {
      id: 'blank-node-relabeling',
      label: 'N-Quads with blank nodes (RDFC-1.0)',
      input: RDFC_NQUADS,
      expected: 'da7c99f51a23604353f6a422ed75fc37e4bafdb279ef5811c5cd5ac551690e4e',
      note: 'Blank nodes are relabelled to _:c14n0/_… and statements sorted canonically.',
    },
  ],
  cbor: [
    {
      id: 'cose-protected-header',
      label: 'COSE protected header map ({"kid":"key-1","alg":-7})',
      input: 'a2636b6964656b65792d3163616c6726',
      expected: 'fa930c3c4c42900477bb63d22ed266219e1c55ffd7a17e37279761ca3f151049',
      note: 'Input keys are out of order; deterministic CBOR sorts them bytewise.',
    },
    {
      id: 'basic-map',
      label: 'Basic map ({"b":2,"a":1}) — RFC 8949 §4.2.1',
      input: 'a2616202616101',
      expected: 'a0d3af9e86e5517f729bad0657e2c6f3b7d03899894c8d6b33759074c893b5e3',
    },
  ],
  jws: [
    {
      id: 'a2a-jws',
      label: 'A2A Agent Card JWS signing input',
      input: JWS_HEADER,
      secondary: A2A_CARD,
      expected: '08076dd4d0bc45079b096713df5161a9f8fdff61a1b9e6118735a6f71255d042',
      note: 'Digest is SHA-256 of the displayed ASCII signing input.',
    },
    {
      id: 'scitt-jws',
      label: 'SCITT statement JWS signing input',
      input: JWS_HEADER,
      secondary: SCITT_STATEMENT,
      expected: '8b14668035895bf1381ed56af3db21c9ec47bd01389856f8532ecbf3520c8fd7',
    },
  ],
  jwk: [
    {
      id: 'ec-p256-thumbprint',
      label: 'EC P-256 JWK with extra private/use/kid members',
      input: JWK_EC,
      expected: 'SomWgyjYq_3GSJURv0Y7Ij8gikCX9YqvxNG7KiF3jsM',
      note: 'The thumbprint is the unpadded base64url SHA-256 of the RFC 7638 required members; extra members are ignored.',
    },
  ],
};

const INVOICE_XSD = `<?xml version="1.0" encoding="UTF-8"?>
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema" elementFormDefault="qualified">
  <xs:element name="invoice">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="seller" type="xs:string"/>
        <xs:element name="buyer" type="xs:string"/>
        <xs:element name="lines">
          <xs:complexType>
            <xs:sequence>
              <xs:element name="line" maxOccurs="unbounded">
                <xs:complexType>
                  <xs:sequence>
                    <xs:element name="description" type="xs:string"/>
                    <xs:element name="amount" type="xs:decimal"/>
                  </xs:sequence>
                  <xs:attribute name="id" type="xs:string" use="required"/>
                </xs:complexType>
              </xs:element>
            </xs:sequence>
          </xs:complexType>
        </xs:element>
      </xs:sequence>
      <xs:attribute name="id" type="xs:string" use="required"/>
      <xs:attribute name="currency" type="xs:string"/>
    </xs:complexType>
  </xs:element>
</xs:schema>`;

const XML_INVOICE_A = `<?xml version="1.0" encoding="UTF-8"?>
<invoice id="INV-1042" currency="EUR">
  <seller>Acme Ltd</seller>
  <buyer>Ada Lovelace</buyer>
  <lines>
    <line id="1">
      <description>Design</description>
      <amount>1200.00</amount>
    </line>
    <line id="2">
      <description>Review</description>
      <amount>300.00</amount>
    </line>
  </lines>
</invoice>`;

const XML_INVOICE_B = `<?xml version="1.0" encoding="UTF-8"?>
<invoice id="INV-1042" currency="EUR">
  <seller>Acme Ltd</seller>
  <buyer>Ada Lovelace</buyer>
  <lines>
    <line id="2">
      <description>Review</description>
      <amount>350.00</amount>
    </line>
    <line id="1">
      <description>Design</description>
      <amount>1200.00</amount>
    </line>
    <line id="3">
      <description>Validation</description>
      <amount>80.00</amount>
    </line>
  </lines>
</invoice>`;

const XML_INVOICE_BAD = `<invoice id="INV-1042" currency="EUR">
  <seller>Acme Ltd</seller>
  <lines>
    <line id="1">
      <description>Design</description>
      <amount>not-a-number</amount>
    </line>
  </lines>
</invoice>`;

const JSON_INVOICE_SCHEMA = `{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["invoice"],
  "properties": {
    "invoice": {
      "type": "object",
      "required": ["id", "currency", "seller", "buyer", "lines"],
      "properties": {
        "id": { "type": "string" },
        "currency": { "type": "string" },
        "seller": { "type": "string" },
        "buyer": { "type": "string" },
        "lines": {
          "type": "array",
          "items": {
            "type": "object",
            "required": ["id", "description", "amount"],
            "properties": {
              "id": { "type": "string" },
              "description": { "type": "string" },
              "amount": { "type": "number" }
            },
            "additionalProperties": false
          }
        }
      },
      "additionalProperties": false
    }
  },
  "additionalProperties": false
}`;

const JSON_INVOICE_A = `{
  "invoice": {
    "id": "INV-1042",
    "currency": "EUR",
    "seller": "Acme Ltd",
    "buyer": "Ada Lovelace",
    "lines": [
      { "id": "1", "description": "Design", "amount": 1200.00 },
      { "id": "2", "description": "Review", "amount": 300.00 }
    ]
  }
}`;

const JSON_INVOICE_B = `{
  "invoice": {
    "id": "INV-1042",
    "currency": "EUR",
    "seller": "Acme Ltd",
    "buyer": "Ada Lovelace",
    "lines": [
      { "id": "2", "description": "Review", "amount": 350.00 },
      { "id": "1", "description": "Design", "amount": 1200.00 },
      { "id": "3", "description": "Validation", "amount": 80.00 }
    ]
  }
}`;

const JSON_INVOICE_BAD = `{
  "invoice": {
    "id": "INV-1042",
    "currency": "EUR",
    "seller": "Acme Ltd",
    "lines": [
      { "id": "1", "description": "Design", "amount": "not-a-number" }
    ]
  }
}`;

const HTML_ARTICLE_A = `<!doctype html>
<html>
  <head><title>Invoice INV-1042</title></head>
  <body>
    <h1>Invoice INV-1042</h1>
    <p>Total: 1500.00 EUR</p>
  </body>
</html>`;

const HTML_ARTICLE_B = `<!doctype html>
<html>
  <head><title>Invoice INV-1042</title></head>
  <body>
    <h1>Invoice INV-1042</h1>
    <p>Total: 1580.00 EUR</p>
    <p>Status: review</p>
  </body>
</html>`;

const YAML_INVOICE_A = `invoice:
  id: INV-1042
  currency: EUR
  buyer: Ada Lovelace
  total: 1500.00
`;

const YAML_INVOICE_B = `invoice:
  id: INV-1042
  currency: EUR
  buyer: Ada Lovelace
  total: 1580.00
  status: review
`;

const TOML_INVOICE_A = `[invoice]
id = "INV-1042"
currency = "EUR"
buyer = "Ada Lovelace"
total = 1500.00
`;

const TOML_INVOICE_B = `[invoice]
id = "INV-1042"
currency = "EUR"
buyer = "Ada Lovelace"
total = 1580.00
status = "review"
`;

export interface DiffSample {
  id: string;
  format: DiffFormat;
  label: string;
  profile: Profile;
  first: string;
  second: string;
  matchBy?: string;
  schema?: string;
  schemaDialect?: SchemaDialect;
  note: string;
}

export const DIFF_SAMPLES: DiffSample[] = [
  {
    id: 'xml-invoice',
    format: 'xml',
    label: 'XML invoice — line moved, amount changed, line added',
    profile: 'default',
    first: XML_INVOICE_A,
    second: XML_INVOICE_B,
    matchBy: '@id',
    schema: INVOICE_XSD,
    schemaDialect: 'xsd',
    note: 'Both documents satisfy the XSD. `@id` identity matching aligns the reordered lines.',
  },
  {
    id: 'xml-invoice-schema-break',
    format: 'xml',
    label: 'XML invoice — schema violation',
    profile: 'default',
    first: XML_INVOICE_A,
    second: XML_INVOICE_BAD,
    matchBy: '@id',
    schema: INVOICE_XSD,
    schemaDialect: 'xsd',
    note: 'Document B drops the required buyer and uses a non-decimal amount; the XSD overlay reports both findings.',
  },
  {
    id: 'json-invoice',
    format: 'json',
    label: 'JSON invoice — line moved, amount changed, line added',
    profile: 'default',
    first: JSON_INVOICE_A,
    second: JSON_INVOICE_B,
    matchBy: 'id',
    schema: JSON_INVOICE_SCHEMA,
    schemaDialect: 'json-schema',
    note: 'Both documents satisfy the JSON Schema. `id` keyed matching aligns the reordered lines.',
  },
  {
    id: 'json-invoice-schema-break',
    format: 'json',
    label: 'JSON invoice — schema violation',
    profile: 'default',
    first: JSON_INVOICE_A,
    second: JSON_INVOICE_BAD,
    matchBy: 'id',
    schema: JSON_INVOICE_SCHEMA,
    schemaDialect: 'json-schema',
    note: 'Document B drops the required buyer and sets amount to a string; the JSON Schema overlay reports both.',
  },
  {
    id: 'html-article',
    format: 'html',
    label: 'HTML article — rendered profile',
    profile: 'rendered',
    first: HTML_ARTICLE_A,
    second: HTML_ARTICLE_B,
    note: 'HTML canonical form and semantic diff run over the WHATWG parser in the wasm bundle.',
  },
  {
    id: 'yaml-invoice',
    format: 'yaml',
    label: 'YAML invoice (refused in the published wasm bundle)',
    profile: 'default',
    first: YAML_INVOICE_A,
    second: YAML_INVOICE_B,
    note: 'YAML is refused by the published @moxml/canon wasm bundle (no freestanding yeptris build); the demo shows the exact package error.',
  },
  {
    id: 'toml-invoice',
    format: 'toml',
    label: 'TOML invoice (refused in the published wasm bundle)',
    profile: 'default',
    first: TOML_INVOICE_A,
    second: TOML_INVOICE_B,
    note: 'TOML is refused by the published @moxml/canon wasm bundle (no freestanding teptris build); the demo shows the exact package error.',
  },
];

export const DEFAULT_VERIFY_SAMPLE = VERIFY_SAMPLES.jcs[0];
export const DEFAULT_DIFF_SAMPLE = DIFF_SAMPLES[0];
