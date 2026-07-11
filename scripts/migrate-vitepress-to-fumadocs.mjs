// One-off migration: VitePress markdown (src/docs) to Fumadocs MDX (content/docs).
//
// What it does, per source page:
//   - inlines @include partials and <<< snippet imports (Fumadocs has no equivalent)
//   - strips VitePress nav frontmatter, derives `title` from the first H1 (and a
//     `description` from the lead paragraph where one is cleanly derivable)
//   - converts the ::: container directives:
//       tip -> Callout type="info", warning -> warn, danger -> error
//       details -> Accordions/Accordion, code-group/tabs -> Tabs/Tab, raw -> inlined
//   - ports the single ```mermaid block to a client <Mermaid> component
//   - rewrites VitePress code-fence meta `lang{hl} [label]` to `lang {hl} title="label"`
//   - makes the leftover raw HTML MDX-safe (self-closed void tags, style objects,
//     brace escaping, tip callout blocks, HTML comment removal)
//   - injects the fumadocs-ui component imports each page needs
//
// Run from the website repo root: `node scripts/migrate-vitepress-to-fumadocs.mjs`.
// Kept in the repo as the record of how the docs were migrated.

import fs from 'node:fs';
import path from 'node:path';

const SRC_DIR = 'src/docs';
const OUT_DIR = 'content/docs';
const SRC_ROOT = 'src'; // the VitePress `@/` alias points here

// --- fs helpers -------------------------------------------------------------

function walk(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walk(p));
    else if (p.endsWith('.md')) out.push(p);
  }
  return out;
}

function matchFence(line) {
  const m = line.match(/^(\s*)(`{3,}|~{3,})(.*)$/);
  if (!m) return null;
  return { indent: m[1], marker: m[2], char: m[2][0], info: m[3] };
}

function isDirectiveClose(line) {
  return /^\s*:::\s*$/.test(line);
}

function dedent(lines, n) {
  if (!n) return lines.slice();
  const prefix = ' '.repeat(n);
  return lines.map((l) => (l.startsWith(prefix) ? l.slice(n) : l.replace(/^\s+/, '')));
}


// --- transclusion inlining --------------------------------------------------

function resolveIncludes(content, fileDir) {
  return content.replace(/<!--\s*@include:\s*(\S+?)\s*-->/g, (_, rel) => {
    const target = path.resolve(fileDir, rel);
    return fs.readFileSync(target, 'utf8').replace(/\s+$/, '');
  });
}

function resolveSnippets(content) {
  return content.replace(
    /^<<<\s+@\/(\S+?)\{([^}]+)\}(?:\s+\[([^\]]+)\])?\s*$/gm,
    (_, rel, lang, label) => {
      const code = fs.readFileSync(path.join(SRC_ROOT, rel), 'utf8').replace(/\s+$/, '');
      const info = label ? `${lang} [${label}]` : lang;
      return '```' + info + '\n' + code + '\n```';
    },
  );
}

// --- frontmatter + title + description --------------------------------------

function stripFrontmatter(content) {
  if (!content.startsWith('---\n')) return content;
  const end = content.indexOf('\n---', 4);
  if (end === -1) return content;
  return content.slice(content.indexOf('\n', end + 1) + 1);
}

function extractTitle(lines) {
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^#\s+(.+?)\s*$/);
    if (m) {
      lines.splice(i, 1);
      // drop a blank line left behind by the removed H1
      if (lines[i] !== undefined && lines[i].trim() === '') lines.splice(i, 1);
      return m[1];
    }
  }
  return null;
}

function cleanInline(text) {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function deriveDescription(lines) {
  let fence = null;
  for (const line of lines) {
    const fm = matchFence(line);
    if (fence) {
      if (fm && fm.char === fence) fence = null;
      continue;
    }
    if (fm) {
      fence = fm.char;
      continue;
    }
    const t = line.trim();
    if (!t) continue;
    if (/^(#|:::|<|-|\*|>|\d+\.|\||<<<|<!--)/.test(t)) continue;
    let d = cleanInline(t);
    if (d.length < 20) continue;
    if (d.length > 160) {
      const cut = d.slice(0, 160);
      const lastDot = cut.lastIndexOf('. ');
      const lastSpace = cut.lastIndexOf(' ');
      d = lastDot > 60 ? cut.slice(0, lastDot + 1) : cut.slice(0, lastSpace);
    }
    return d;
  }
  return null;
}

// --- code fence meta: `lang{hl} [label]` -> `lang {hl} title="label"` -------

// Shiki (Fumadocs' highlighter) does not bundle a few languages the VitePress
// docs used; map them to the closest bundled grammar so the build does not fail.
const LANG_ALIAS = { env: 'ini', hjson: 'json' };

function aliasLang(lang) {
  return LANG_ALIAS[lang] || lang;
}

function parseFenceInfo(info) {
  const m = info.trim().match(/^([\w-]*)\s*(\{[^}]*\})?\s*(?:\[([^\]]+)\])?\s*$/);
  if (!m) return { raw: info.trim() };
  return { lang: aliasLang(m[1] || ''), hl: m[2] || '', label: m[3] || '' };
}

function fumadocsFenceInfo(info) {
  const p = parseFenceInfo(info);
  if (p.raw !== undefined) return p.raw;
  let out = p.lang;
  if (p.hl) out += ' ' + p.hl;
  if (p.label) out += ` title=${JSON.stringify(p.label)}`;
  return out.trim();
}

// --- directive + mermaid conversion (line based) ----------------------------

const CALLOUT_TYPE = { tip: 'info', info: 'info', note: 'info', warning: 'warn', danger: 'error' };

function collectFence(lines, i) {
  // lines[i] opens a fence; return { info, body, next }
  const open = matchFence(lines[i]);
  const body = [];
  let j = i + 1;
  while (j < lines.length) {
    const fm = matchFence(lines[j]);
    if (fm && fm.char === open.char && lines[j].trim().replace(new RegExp('\\' + open.char, 'g'), '') === '') break;
    body.push(lines[j]);
    j++;
  }
  return { info: open.info.trim(), body, next: j + 1 };
}

function convertCodeGroup(lines, start, indent) {
  const dropWidth = indent ? indent.length : 0;
  const tabs = [];
  let i = start + 1;
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') { i++; continue; }
    const fm = matchFence(line);
    if (fm) {
      const fence = collectFence(lines, i);
      const p = parseFenceInfo(fence.info);
      const title = p.label || p.lang || `Tab ${tabs.length + 1}`;
      let fenceInfo = (p.lang || '') + (p.hl ? ' ' + p.hl : '');
      tabs.push({ title, fenceInfo: fenceInfo.trim(), body: dedent(fence.body, dropWidth) });
      i = fence.next;
      continue;
    }
    break; // non-fence, non-blank ends the group (tolerates missing close)
  }
  if (i < lines.length && isDirectiveClose(lines[i])) i++; // eat explicit close
  // JSX block tags are emitted at column 0 (not re-indented back into the list
  // they may have come from): an indented closing tag gets absorbed as list-item
  // continuation and breaks MDX parsing.
  const out = [];
  out.push(`<Tabs items={${JSON.stringify(tabs.map((t) => t.title))}}>`);
  for (const t of tabs) {
    out.push(`<Tab value=${JSON.stringify(t.title)}>`);
    out.push('');
    out.push('```' + t.fenceInfo);
    for (const b of t.body) out.push(b);
    out.push('```');
    out.push('');
    out.push('</Tab>');
  }
  out.push('</Tabs>');
  out.push('');
  return { lines: out, next: i, uses: { tabs: true } };
}

function collectDirectiveInner(lines, start) {
  // start points just after an opening directive; returns inner lines up to the
  // matching bare ::: (fence aware, depth aware), and the index after it.
  const inner = [];
  let i = start;
  let depth = 1;
  let fence = null;
  while (i < lines.length) {
    const line = lines[i];
    const fm = matchFence(line);
    if (fence) {
      inner.push(line);
      if (fm && fm.char === fence) fence = null;
      i++;
      continue;
    }
    if (fm) { fence = fm.char; inner.push(line); i++; continue; }
    if (/^\s*:::\s*\w[\w-]*/.test(line)) { depth++; inner.push(line); i++; continue; }
    if (isDirectiveClose(line)) {
      depth--;
      if (depth === 0) { i++; break; }
      inner.push(line); i++; continue;
    }
    inner.push(line);
    i++;
  }
  return { inner, next: i };
}

function convertDirectives(lines) {
  const uses = { tabs: false, accordion: false, mermaid: false };
  const out = [];
  let i = 0;
  let fence = null;
  while (i < lines.length) {
    const line = lines[i];
    const fm = matchFence(line);
    if (fence) {
      out.push(line);
      if (fm && fm.char === fence) fence = null;
      i++;
      continue;
    }
    if (fm) {
      if (fm.info.trim().toLowerCase().startsWith('mermaid')) {
        const fence2 = collectFence(lines, i);
        const chart = fence2.body.join('\n').replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
        out.push('<Mermaid chart={`' + chart + '`} />');
        out.push('');
        uses.mermaid = true;
        i = fence2.next;
        continue;
      }
      fence = fm.char;
      out.push(line);
      i++;
      continue;
    }
    const d = line.match(/^(\s*):::\s*(tip|warning|danger|info|note|details|code-group|tabs|raw)\b\s*(.*)$/);
    if (d) {
      const indent = d[1];
      const type = d[2];
      const rest = d[3].trim().replace(/\*\*/g, '').replace(/`/g, '').replace(/\\/g, '');
      if (type === 'code-group' || type === 'tabs') {
        const r = convertCodeGroup(lines, i, indent);
        out.push(...r.lines);
        uses.tabs = true;
        i = r.next;
        continue;
      }
      const r = collectDirectiveInner(lines, i + 1);
      const inner = convertInner(dedent(r.inner, indent.length), uses);
      let block;
      if (type === 'raw') {
        block = inner;
      } else if (type === 'details') {
        const title = rest || 'Details';
        block = [
          '<Accordions type="single">',
          `<Accordion title=${JSON.stringify(title)}>`,
          '',
          ...inner,
          '',
          '</Accordion>',
          '</Accordions>',
          '',
        ];
        uses.accordion = true;
      } else {
        const titleAttr = rest ? ` title=${JSON.stringify(rest)}` : '';
        block = [`<Callout type="${CALLOUT_TYPE[type]}"${titleAttr}>`, '', ...inner, '', '</Callout>', ''];
      }
      out.push(...block);
      i = r.next;
      continue;
    }
    out.push(line);
    i++;
  }
  return { lines: out, uses };
}

function convertInner(innerLines, uses) {
  const r = convertDirectives(innerLines);
  uses.tabs = uses.tabs || r.uses.tabs;
  uses.accordion = uses.accordion || r.uses.accordion;
  uses.mermaid = uses.mermaid || r.uses.mermaid;
  return r.lines;
}

// --- fence meta rewrite pass (standalone fences) ----------------------------

function rewriteFenceMeta(lines) {
  const out = [];
  let fence = null;
  for (const line of lines) {
    const fm = matchFence(line);
    if (fence) {
      out.push(line);
      if (fm && fm.char === fence) fence = null;
      continue;
    }
    if (fm && fm.info.trim() !== '') {
      fence = fm.char;
      out.push(fm.indent + fm.marker + fumadocsFenceInfo(fm.info));
      continue;
    }
    if (fm) { fence = fm.char; out.push(line); continue; }
    out.push(line);
  }
  return out;
}

// --- MDX safety pass (prose only) -------------------------------------------

function styleToObject(style) {
  const props = style
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((decl) => {
      const idx = decl.indexOf(':');
      const key = decl.slice(0, idx).trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      const val = decl.slice(idx + 1).trim();
      return `${key}: ${JSON.stringify(val)}`;
    });
  return `{{ ${props.join(', ')} }}`;
}

function fixProseLine(line) {
  // Turn markdown images into <img> tags. fumadocs-mdx otherwise tries to bundle
  // a `![](/static/...)` path as a static import; the assets live under the
  // public root and are served by URL at runtime, so keep them as plain <img>.
  line = line.replace(
    /!\[([^\]]*)\]\(([^)\s]+)\)/g,
    (_, alt, src) => `<img src=${JSON.stringify(src)} alt=${JSON.stringify(alt)} />`,
  );
  // Escape literal braces first (leaving inline-code spans untouched) so the JSX
  // objects produced below are not themselves escaped.
  line = line
    .split(/(`[^`]*`)/)
    .map((seg) => (seg.startsWith('`') ? seg : seg.replace(/([{}])/g, '\\$1')))
    .join('');
  // self-close void img/br and turn style strings into JSX objects
  line = line.replace(/<img\b([^>]*?)\s*\/?>/g, (_, attrs) => `<img${attrs} />`);
  line = line.replace(/<br\s*\/?>/g, '<br />');
  line = line.replace(/style="([^"]*)"/g, (_, s) => `style=${styleToObject(s)}`);
  return line;
}

function mdxSafetyPass(text) {
  // multi-line rewrites first
  text = text.replace(
    /<div class="tip custom-block"[^>]*>\s*([\s\S]*?)\s*<\/div>/g,
    (_, inner) => `<Callout>\n${inner.trim()}\n</Callout>`,
  );
  text = text.replace(/<!--[\s\S]*?-->/g, '');

  const lines = text.split('\n');
  const out = [];
  let fence = null;
  for (const line of lines) {
    const fm = matchFence(line);
    if (fence) {
      out.push(line);
      if (fm && fm.char === fence) fence = null;
      continue;
    }
    if (fm) { fence = fm.char; out.push(line); continue; }
    out.push(fixProseLine(line));
  }
  return out.join('\n');
}

// --- assemble ---------------------------------------------------------------

function buildImports(uses) {
  const imports = [];
  if (uses.tabs) imports.push("import { Tab, Tabs } from 'fumadocs-ui/components/tabs';");
  if (uses.accordion)
    imports.push("import { Accordion, Accordions } from 'fumadocs-ui/components/accordion';");
  if (uses.mermaid) imports.push("import { Mermaid } from '../../../components/mdx/mermaid';");
  return imports;
}

function frontmatter(title, description) {
  const out = ['---', `title: ${JSON.stringify(title)}`];
  if (description) out.push(`description: ${JSON.stringify(description)}`);
  out.push('---');
  return out.join('\n');
}

function migrate(file) {
  const rel = path.relative(SRC_DIR, file);
  const dir = path.dirname(file);

  let content = fs.readFileSync(file, 'utf8');
  content = resolveIncludes(content, dir);
  content = resolveSnippets(content);
  content = stripFrontmatter(content);

  let lines = content.split('\n');
  const title = extractTitle(lines) || rel.replace(/\.md$/, '');
  const description = deriveDescription(lines);

  // MDX-safety runs on the raw prose first (escaping stray braces, self-closing
  // void tags, turning tip HTML into callouts) so the JSX the directive pass
  // generates afterwards keeps its real `{...}` expressions.
  const safe = mdxSafetyPass(lines.join('\n'));
  const converted = convertDirectives(safe.split('\n'));
  lines = rewriteFenceMeta(converted.lines);
  let body = lines.join('\n');
  body = body.replace(/\n{3,}/g, '\n\n').replace(/^\n+/, '').replace(/\s+$/, '') + '\n';

  const imports = buildImports(converted.uses);
  const head = [frontmatter(title, description)];
  if (imports.length) head.push('', imports.join('\n'));
  const outText = head.join('\n') + '\n\n' + body;

  const outPath = path.join(OUT_DIR, rel.replace(/\.md$/, '.mdx'));
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, outText);
  return { outPath, uses: converted.uses };
}

const files = walk(SRC_DIR);
let mermaidPages = 0;
for (const f of files) {
  const r = migrate(f);
  if (r.uses.mermaid) mermaidPages++;
}
console.log(`Migrated ${files.length} pages -> ${OUT_DIR} (${mermaidPages} with mermaid).`);
