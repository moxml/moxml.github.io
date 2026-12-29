import { describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  canonicalDigestXml,
  canonicalizeXml,
  compileXsd,
  initModel,
  parse,
} from '@moxml/moxml';
import {
  SAMPLE_XML,
  SAMPLE_XPATH,
  SAMPLE_XPATH_HINT,
  SAMPLE_XSD,
} from '../src/data/playground-samples';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('playground page and nav', () => {
  it('the playground page exists', () => {
    expect(existsSync(join(root, 'src/pages/playground.astro'))).toBe(true);
  });

  it('the sample inputs are non-empty', () => {
    expect(SAMPLE_XML).toContain('<record');
    expect(SAMPLE_XPATH.length).toBeGreaterThan(0);
    expect(SAMPLE_XPATH_HINT.length).toBeGreaterThan(10);
    expect(SAMPLE_XSD).toContain('<xs:schema');
  });
});

describe('playground samples against @moxml/moxml', () => {
  it('sample XML parses and evaluates the sample XPath', async () => {
    const doc = await parse(SAMPLE_XML);
    expect(doc.rootName()).toBe('record');
    const result = doc.xpathTyped(SAMPLE_XPATH);
    expect(result.isNodeset()).toBe(true);
    expect(result.nodes()).toHaveLength(3);
    doc.dispose();
  });

  it('sample XPath uses a document-declared namespace prefix', async () => {
    const doc = await parse(SAMPLE_XML);
    expect(doc.xpath('//dc:title')).toBe('Ada Lovelace');
    expect(doc.xpathCount('//tag')).toBe(2);
    doc.dispose();
  });

  it('sample XML has a canonical form and SHA-256 digest, comments dropped', async () => {
    await initModel();
    const canonical = canonicalizeXml(SAMPLE_XML);
    expect(canonical).not.toContain('<!--');
    expect(canonical).toContain('<record xmlns:dc="http://purl.org/dc/elements/1.1/" id="1042">');
    expect(canonicalDigestXml(SAMPLE_XML)).toMatch(/^[0-9a-f]{64}$/);
  });

  it('sample XSD validates the sample XML', async () => {
    const doc = await parse(SAMPLE_XML);
    const schema = await compileXsd(SAMPLE_XSD);
    const verdict = schema.validate(doc);
    expect(verdict).toEqual({ valid: true, errors: [] });
    schema.dispose();
    doc.dispose();
  });

  it('sample XSD rejects a document that breaks the schema', async () => {
    const broken = await parse('<record id="not-an-integer"><name>Ada</name></record>');
    const schema = await compileXsd(SAMPLE_XSD);
    const verdict = schema.validate(broken);
    expect(verdict.valid).toBe(false);
    expect(verdict.errors.length).toBeGreaterThan(0);
    schema.dispose();
    broken.dispose();
  });
});
