// Превращает .md из content/ в готовый HTML на этапе сборки.
// В браузер markdown-парсер не попадает: страница получает уже размеченный текст,
// список заголовков для оглавления и метаданные из шапки файла.

import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import GithubSlugger from 'github-slugger';

const ROOT = path.resolve(process.cwd(), 'content');
const DOC_ORDER = ['index', 'projects', 'files', 'content', 'check', 'release', 'settings'];
const VIRTUAL = 'virtual:docs-index';

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };
const decode = (s) => s.replace(/&(amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m]);
const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function parseFrontmatter(src) {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {}, body: src };
  const meta = Object.create(null);
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: src.slice(m[0].length) };
}

// Ссылки из документации ведут на файлы репозитория. Здесь они становятся адресами сайта.
function rewriteHref(href, file, { base }) {
  if (/[\\\u0000-\u0020\u007f]/u.test(href) || href.startsWith('//')) return null;
  if (/^(https?:|mailto:)/.test(href)) return { href, external: true };
  if (href.startsWith('#')) return { href };
  // Адрес от корня сайта: /pricing/ → {base}pricing/
  if (href.startsWith('/')) return { href: base + href.slice(1) };
  const [rawPath, hash = ''] = href.split('#');
  const h = hash ? '#' + hash : '';
  const rel = path.relative(ROOT, file).split(path.sep).join('/'); // docs/ru/index.md
  const target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), rawPath));

  let m = target.match(/^docs\/(ru|en)\/?(?:([a-z-]+)\.md)?$/);
  if (m) {
    const slug = !m[2] || m[2] === 'index' ? '' : m[2] + '/';
    return { href: `${base}docs/${m[1]}/${slug}${h}` };
  }
  if (target === 'docs/TIERS.md') return { href: `${base}pricing/` };
  if (target === 'CHANGELOG.md') return { href: `${base}news/#changelog` };
  if (target === 'FUNCTIONS.md') return { href: `${base}features/` };
  return null;
}

export function renderMarkdown(src, file, opts) {
  const { meta, body } = parseFrontmatter(src);
  const slugger = new GithubSlugger();
  const headings = [];
  const lang = /[\\/]en[\\/]/.test(file) ? 'en' : 'ru';
  const anchorLabel = lang === 'en' ? 'Link to this section' : 'Ссылка на раздел';

  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      html({ text }) {
        return escapeHtml(text);
      },
      heading({ tokens, depth }) {
        const inner = this.parser.parseInline(tokens);
        const text = decode(inner.replace(/<[^>]+>/g, ''));
        const id = slugger.slug(text);
        const attribute = escapeHtml(id);
        headings.push({ depth, text, id });
        if (depth === 1) return `<h1 id="${attribute}">${inner}</h1>\n`;
        return `<h${depth} id="${attribute}"><a class="anchor" href="#${attribute}" aria-label="${anchorLabel}">#</a>${inner}</h${depth}>\n`;
      },
      link({ href, title, tokens }) {
        const inner = this.parser.parseInline(tokens);
        const r = rewriteHref(href, file, opts);
        if (!r) return inner;
        const t = title ? ` title="${escapeHtml(title)}"` : '';
        const ext = r.external ? ' target="_blank" rel="noopener"' : '';
        return `<a href="${escapeHtml(r.href)}"${t}${ext}>${inner}</a>`;
      },
      image({ href, title, text }) {
        const alt = escapeHtml(decode(text));
        if (/[\\\u0000-\u0020\u007f]/u.test(href) || href.startsWith('//')) return alt;
        const src = href.startsWith('/') ? opts.base + href.slice(1) : href;
        if (!href.startsWith('/') && !/^https:\/\//i.test(href)) return alt;
        const caption = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img src="${escapeHtml(src)}" alt="${alt}"${caption}>`;
      },
      code({ text, lang: codeLang }) {
        const l = codeLang ? ` data-lang="${escapeHtml(codeLang)}"` : '';
        return `<div class="code"${l}><pre><code>${escapeHtml(text)}</code></pre><button type="button" class="code-copy" data-copy>${
          lang === 'en' ? 'Copy' : 'Копировать'
        }</button></div>\n`;
      },
    },
  });

  let html = marked.parse(body);
  html = html.replace(/<table>/g, '<div class="table-wrap"><table>').replace(/<\/table>/g, '</table></div>');

  const h1 = headings.find((h) => h.depth === 1);
  // Первый абзац после заголовка служит описанием страницы для поисковиков.
  const firstP = html.match(/<p>([\s\S]*?)<\/p>/);
  const description = firstP ? decode(firstP[1].replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim() : '';

  return {
    html,
    title: meta.title || (h1 ? h1.text : ''),
    description: meta.summary || description,
    headings: headings.filter((h) => h.depth > 1 && h.depth < 4),
    meta,
  };
}

function buildDocsIndex(opts) {
  const out = {};
  for (const lang of ['ru', 'en']) {
    const dir = path.join(ROOT, 'docs', lang);
    out[lang] = DOC_ORDER.filter((s) => fs.existsSync(path.join(dir, s + '.md'))).map((slug) => {
      const file = path.join(dir, slug + '.md');
      const r = renderMarkdown(fs.readFileSync(file, 'utf8'), file, opts);
      return { slug, title: r.title, description: r.description, headings: r.headings };
    });
  }
  return out;
}

export default function markdownPlugin(opts) {
  return {
    name: 'sborka-markdown',
    enforce: 'pre',
    resolveId(id) {
      if (id === VIRTUAL) return '\0' + VIRTUAL;
    },
    load(id) {
      if (id === '\0' + VIRTUAL) {
        // Пересобирать индекс, если документация поменялась во время разработки.
        for (const lang of ['ru', 'en']) {
          for (const s of DOC_ORDER) {
            const f = path.join(ROOT, 'docs', lang, s + '.md');
            if (fs.existsSync(f)) this.addWatchFile(f);
          }
        }
        return `export default ${JSON.stringify(buildDocsIndex(opts))};`;
      }
    },
    transform(code, id) {
      const clean = id.split('?')[0];
      if (!clean.endsWith('.md')) return;
      return { code: `export default ${JSON.stringify(renderMarkdown(code, clean, opts))};`, map: null };
    },
    handleHotUpdate({ file, server }) {
      if (file.endsWith('.md')) {
        const mod = server.moduleGraph.getModuleById('\0' + VIRTUAL);
        if (mod) server.moduleGraph.invalidateModule(mod);
      }
    },
  };
}
