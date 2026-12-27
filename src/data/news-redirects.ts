// Redirects for the blog posts folded into digests and archived under
// src/content/blog-archive/. One entry per archived post: the legacy URL maps
// to the digest section that now carries its content, so an old link lands on
// the answer instead of a 404.
//
// Astro writes a static redirect stub at each `from` path (meta refresh +
// canonical + a fallback link); the fragment is preserved in all three.
// test/news.spec.ts asserts that every archived post has an entry here and
// that every target resolves to a live post and a real heading anchor.
export const ARCHIVED_POST_REDIRECTS: Record<string, string> = {
  // Folded into "The moxml engine family" (2026-12-25).
  '/blog/2026-12-19-canonical-xml-and-the-python-runtime':
    '/blog/2026-12-25-the-moxml-engine-family/#canonical-xml-and-the-canonical-digest',
  '/blog/2026-12-20-leptris-engine-backend':
    '/blog/2026-12-25-the-moxml-engine-family/#the-engine-family-in-every-runtime',
  '/blog/2026-12-22-ruby-parity-in-moxml-rs':
    '/blog/2026-12-25-the-moxml-engine-family/#full-moxml-ruby-facade-parity',
  '/blog/2026-12-25-ractor-safe-ruby':
    '/blog/2026-12-25-the-moxml-engine-family/#ractor-safe-ruby',
  '/blog/2026-12-25-moxml-0-6-72':
    '/blog/2026-12-25-the-moxml-engine-family/#nokogiri-parity-and-the-recover-contract',

  // Folded into "moxml-rs grows a face" (2026-12-21).
  '/blog/2026-12-20-html-on-the-model':
    '/blog/2026-12-21-moxml-rs-grows-a-face/#html-on-the-moxml-model',
  '/blog/2026-12-21-xsd-validation':
    '/blog/2026-12-21-moxml-rs-grows-a-face/#structural-xsd-validation',
  '/blog/2026-12-21-source-spans':
    '/blog/2026-12-21-moxml-rs-grows-a-face/#source-byte-spans',

  // Folded into "canon on the moxml model" (2026-12-27).
  '/blog/2026-12-25-canon-joins-moxml':
    '/blog/2026-12-27-canon-on-the-moxml-model/#canon-joins-the-moxml-organization',
  '/blog/2026-12-25-canon-one-contract-four-runtimes':
    '/blog/2026-12-27-canon-on-the-moxml-model/#one-contract-four-runtimes',
  '/blog/2026-12-27-canon-patch-formats':
    '/blog/2026-12-27-canon-on-the-moxml-model/#standard-patch-formats',
};
