// The editorial policy as a repo-level gate (riboseinc/site-guidelines
// 09-news-editorial-policy.md): "one post, one newsworthy thing, told in
// full". Posts under the prose floor are folded into a digest, archived (never
// deleted), and their URLs redirected to the digest section that now carries
// their content. These tests keep all three halves true.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARCHIVED_POST_REDIRECTS } from '../src/data/news-redirects';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const blogDir = join(root, 'src/content/blog');
const archiveDir = join(root, 'src/content/blog-archive');

// The policy's floors, in prose words: code, frontmatter and markup do not
// count, only the sentences a reader reads.
const DEFAULT_FLOOR = 800;
const LAUNCH_FLOOR = 2000;
const LAUNCH_TITLE = /\b(?:introducing|launch(?:ed|es|ing)?|announcing)\b/i;

// Title rules: the title names the outcome or the subject, never the plumbing,
// and never leads with a version token.
const PLUMBING = [
  /\brelease[- ]notes?\b/i,
  /\bweekly update\b/i,
  /\bstatus update\b/i,
  /\bchangelog\b/i,
  /\bwhat['’]?s new\b/i,
  /\bwelcome\b/i,
  /\bgoes live\b/i,
  /\bredesign(?:ed)?\b/i,
  /\bblog\b/i,
  /\bfeed\b/i,
  /\bsite\b/i,
];
const VERSION_LEAD = /^\s*(?:v(?:ersion)?\s*)?\d+(?:\.\d+)+(?:[\w.+-]*)?(?:\s|$|:|,)/i;

const posts = readdirSync(blogDir)
  .filter((file) => /\.mdx?$/.test(file))
  .map((file) => {
    const raw = readFileSync(join(blogDir, file), 'utf8');
    const [, frontmatter, body] = raw.split(/^---\n([\s\S]*?)\n---\n/);
    const title = (frontmatter.match(/^title:\s*"?(.*?)"?\s*$/m) ?? [])[1] ?? '';
    return {
      file,
      id: file.replace(/\.mdx?$/, ''),
      raw,
      body,
      title,
      words: countProse(body),
    };
  });

function countProse(markdown: string) {
  return tokenize(markdown).filter((token) => /[\p{L}\p{N}]/u.test(token)).length;
}

// Strip everything a reader does not read as prose: fenced code, inline code,
// link targets, images, markup, table rules and list markers.
function tokenize(markdown: string) {
  return markdown
    .replace(/^```[\s\S]*?^```\s*$/gm, ' ')
    .replace(/^~~~[\s\S]*?^~~~\s*$/gm, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
    .replace(/^\s*\|?[\s:|-]+\|?\s*$/gm, ' ')
    .replace(/\|/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_]+/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

// Astro gives every heading an `id` (github-slugger); a redirect fragment is
// only correct if it matches one of them.
function headingSlugs(markdown: string) {
  return (markdown.match(/^#{1,6}\s+(.+)$/gm) ?? []).map((line) =>
    line
      .replace(/^#{1,6}\s+/, '')
      .replace(/`([^`]*)`/g, '$1')
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s_-]/gu, '')
      .trim()
      .replace(/\s+/g, '-'),
  );
}

const postPath = (id: string) => `/blog/${id}/`;

describe('blog posts meet the editorial floor', () => {
  it('every post is a feature article or a digest, not a short note', () => {
    expect(posts.length).toBeGreaterThan(0);
    for (const post of posts) {
      const floor = LAUNCH_TITLE.test(post.title) ? LAUNCH_FLOOR : DEFAULT_FLOOR;
      expect(
        post.words,
        `${post.file} has ${post.words} prose words (floor ${floor})`,
      ).toBeGreaterThanOrEqual(floor);
    }
  });

  it('titles name the subject, not the plumbing, and never lead with a version', () => {
    for (const post of posts) {
      for (const pattern of PLUMBING) {
        expect(pattern.test(post.title), `${post.file} title matches ${pattern}`).toBe(false);
      }
      expect(
        VERSION_LEAD.test(post.title),
        `${post.file} title leads with a version token`,
      ).toBe(false);
    }
  });

  it('titles are unique', () => {
    const titles = posts.map((post) => post.title.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
  });
});

describe('folded posts are archived with their URLs intact', () => {
  const archived = existsSync(archiveDir) ? readdirSync(archiveDir) : [];
  const liveIds = new Set(posts.map((post) => post.id));

  it('the archive lives outside the blog collection glob', () => {
    // content.config.ts loads `**/*.{md,mdx}` from ./src/content/blog, so an
    // archive inside that directory would still be published.
    const contentConfig = readFileSync(join(root, 'src/content.config.ts'), 'utf8');
    const base = contentConfig.match(/base:\s*'\.\/([^']+)'/)?.[1];
    if (!base) throw new Error('src/content.config.ts: no collection base found');
    expect(base).toBe('src/content/blog');
    expect(relative(resolve(root, base), archiveDir).startsWith('..')).toBe(true);
  });

  it('every archived post redirects to a live post', () => {
    expect(archived.length).toBeGreaterThan(0);
    for (const file of archived) {
      const from = `/blog/${file.replace(/\.mdx?$/, '')}`;
      const target = ARCHIVED_POST_REDIRECTS[from];
      expect(target, `${file} has no redirect entry`).toBeDefined();
      const [path = '', anchor = ''] = target.split('#');
      const targetId = path.replace(/^\/blog\//, '').replace(/\/$/, '');
      expect(liveIds.has(targetId), `${from} redirects to the missing post ${path}`).toBe(true);
      expect(anchor, `${from} redirects without a section anchor`).toBeTruthy();
    }
  });

  it('no redirect points at a section that does not exist', () => {
    for (const [from, target] of Object.entries(ARCHIVED_POST_REDIRECTS)) {
      const [path = '', anchor = ''] = target.split('#');
      const post = posts.find((candidate) => postPath(candidate.id) === path);
      if (!post) throw new Error(`${from} redirects to the missing post ${path}`);
      expect(
        headingSlugs(post.body),
        `${from} -> ${target}: no heading "${anchor}" in ${post.file}`,
      ).toContain(anchor);
    }
  });

  it('every redirect entry corresponds to an archived post', () => {
    const archivedPaths = new Set(
      archived.map((file) => `/blog/${file.replace(/\.mdx?$/, '')}`),
    );
    for (const from of Object.keys(ARCHIVED_POST_REDIRECTS)) {
      expect(archivedPaths.has(from), `${from} redirects but is not archived`).toBe(true);
    }
  });

  it('an archived post is never also live', () => {
    for (const file of archived) {
      expect(
        existsSync(join(blogDir, file)),
        `${file} is both archived and live`,
      ).toBe(false);
    }
  });

  it('the Astro config carries the redirect map', () => {
    const config = readFileSync(join(root, 'astro.config.mjs'), 'utf8');
    expect(config).toMatch(/redirects:\s*\{\s*\.\.\.ARCHIVED_POST_REDIRECTS\s*\}/);
  });
});
