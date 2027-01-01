import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel: string) => readFileSync(join(root, rel), 'utf8');

describe('news audit: article structured data', () => {
  const template = read('src/pages/blog/[...slug].astro');
  const layout = read('src/components/BaseLayout.astro');

  it('blog articles emit BlogPosting JSON-LD with required fields and timezone date', () => {
    expect(template).toContain("'@type': 'BlogPosting'");
    expect(template).toContain('datePublished: publishedAt');
    expect(template).toContain('toISOString()');
    for (const field of ['author', 'publisher', 'image', 'mainEntityOfPage']) {
      expect(template).toContain(`${field}:`);
    }
    expect(template).toContain('jsonLd={[articleJsonLd, breadcrumbJsonLd]}');
    expect(layout).toContain('jsonLd?: Record<string, unknown>[]');
  });

  it('blog articles emit Blog and BreadcrumbList JSON-LD', () => {
    expect(template).toContain("'@type': 'BreadcrumbList'");
    expect(template).toContain("'@type': 'ListItem'");
    expect(template).toContain("itemListElement:");
    expect(template).toContain("name: 'Home'");
    expect(template).toContain("name: 'Blog'");
  });
});

describe('news audit: reader address in flagged long posts', () => {
  const posts = [
    'src/content/blog/2026-12-21-moxml-rs-grows-a-face.md',
    'src/content/blog/2026-12-25-the-moxml-engine-family.md',
    'src/content/blog/2026-12-27-canon-on-the-moxml-model.md',
  ];

  it('each flagged post addresses the reader with you/your or we/our/I', () => {
    for (const post of posts) {
      expect(read(post), post).toMatch(/\b(you|your|we|our|I|my)\b/i);
    }
  });
});
