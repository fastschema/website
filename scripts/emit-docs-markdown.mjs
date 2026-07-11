// Emits a raw-markdown twin for every docs page into the static build output,
// plus an llms.txt index, so AI agents (and the Copy Markdown button) can read
// the docs without parsing HTML. Runs after `react-router build`; the router
// cannot own these URLs because the docs catch-all route already matches
// /docs/*, while the static host happily serves real files first.
import { glob, mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const CONTENT_DIR = 'content/docs';
const OUT_DIR = 'build/client';
const SITE = 'https://fastschema.com';

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { attrs: {}, body: raw };
  const attrs = {};
  for (const line of match[1].split(/\r?\n/)) {
    const sep = line.indexOf(':');
    if (sep === -1) continue;
    const key = line.slice(0, sep).trim();
    const value = line
      .slice(sep + 1)
      .trim()
      .replace(/^["']|["']$/g, '');
    if (key) attrs[key] = value;
  }
  return { attrs, body: raw.slice(match[0].length) };
}

// MDX component imports are build-time plumbing, not content; drop them so the
// markdown twin reads clean. Lines inside code fences are left untouched.
function stripMdxImports(body) {
  let inFence = false;
  return body
    .split('\n')
    .filter((line) => {
      if (/^\s*(```|~~~)/.test(line)) {
        inFence = !inFence;
        return true;
      }
      if (inFence) return true;
      return !/^import\s.+\sfrom\s+['"].+['"];?\s*$/.test(line);
    })
    .join('\n')
    .replace(/\n{3,}/g, '\n\n');
}

// Mirrors fumadocs slug rules: strip the extension, drop a trailing "index".
function urlFor(entry) {
  const slugs = entry.replace(/\.mdx$/, '').split(path.sep);
  if (slugs[slugs.length - 1] === 'index') slugs.pop();
  return slugs.length ? `/docs/${slugs.join('/')}` : '/docs';
}

const pages = [];
for await (const entry of glob('**/*.mdx', { cwd: CONTENT_DIR })) {
  const raw = await readFile(path.join(CONTENT_DIR, entry), 'utf8');
  const { attrs, body } = parseFrontmatter(raw);
  const url = urlFor(entry);
  const mdPath = url === '/docs' ? '/docs/index.md' : `${url}.md`;

  const lines = [`# ${attrs.title ?? path.basename(entry, '.mdx')}`, ''];
  if (attrs.description) lines.push(attrs.description, '');
  lines.push(`Source: ${SITE}${url}`, '', stripMdxImports(body).trimStart());

  const outFile = path.join(OUT_DIR, mdPath);
  await mkdir(path.dirname(outFile), { recursive: true });
  await writeFile(outFile, lines.join('\n'));
  pages.push({ url, mdPath, title: attrs.title ?? url, description: attrs.description });
}

pages.sort((a, b) => a.url.localeCompare(b.url));
const index = [
  '# FastSchema',
  '',
  '> Schema-driven Backend as a Service and Go web framework: instant database,',
  '> REST APIs, OpenAPI spec and admin dashboard generated from your schemas.',
  '',
  '## Docs',
  '',
  ...pages.map((p) => {
    const desc = p.description ? `: ${p.description}` : '';
    return `- [${p.title}](${SITE}${p.mdPath})${desc}`;
  }),
  '',
];
await writeFile(path.join(OUT_DIR, 'llms.txt'), index.join('\n'));

// Sitemap + robots.txt for crawlers. The catch-all docs route would otherwise
// answer /robots.txt and /sitemap.xml with the SPA shell (HTTP 200 HTML), which
// search engines reject; real static files are served first by the host.
const sitemapUrls = ['/', ...pages.map((p) => p.url)];
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapUrls.map((u) => `  <url><loc>${SITE}${u}</loc></url>`),
  '</urlset>',
  '',
].join('\n');
await writeFile(path.join(OUT_DIR, 'sitemap.xml'), sitemap);

const robots = [
  'User-agent: *',
  'Allow: /',
  '',
  `Sitemap: ${SITE}/sitemap.xml`,
  '',
].join('\n');
await writeFile(path.join(OUT_DIR, 'robots.txt'), robots);

console.log(
  `emit-docs-markdown: ${pages.length} pages + llms.txt + sitemap.xml + robots.txt`,
);
